
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const {
  ACCESS_TOKEN_SECRET,
  REFRESH_TOKEN_SECRET,
} = require("../config/env");

const { User, RefreshToken } = require("../models");

const {
  generateAccessToken,
  generateRefreshToken,
} = require("../utils/tokenUtils");

// ================= REGISTER =================
const register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // Check required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    // Normalize email
    const normalizedEmail = email.toLowerCase().trim();

    // Check whether email already exists
    const existingUser = await User.findOne({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create customer account
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone,
      role: "CUSTOMER",
    });

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong during registration",
    });
  }
};

// ================= LOGIN =================
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Find user by email
    const user = await User.findOne({
      where: {
        email: email.toLowerCase().trim(),
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Check account status
    if (user.status !== "ACTIVE") {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive",
      });
    }

    // Compare password
    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Hash refresh token before storing it
    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);

    // Decode token expiry
    const decodedToken = jwt.decode(refreshToken);

    await RefreshToken.create({
      userId: user.id,
      token: hashedRefreshToken,
      expiresAt: new Date(decodedToken.exp * 1000),
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong during login",
    });
  }
};

// ================= REFRESH TOKEN =================
const refreshToken = async (req, res) => {
  const transaction = await require("../config/database").sequelize.transaction();

  try {
    const { refreshToken: token } = req.body;

    if (!token) {
      await transaction.rollback();

      return res.status(400).json({
        success: false,
        message: "Refresh token is required",
      });
    }

    // Verify refresh token
    const decoded = jwt.verify(token, REFRESH_TOKEN_SECRET);

    // Find active tokens for this user
    const storedTokens = await RefreshToken.findAll({
      where: {
        userId: decoded.id,
        revoked: false,
      },
      transaction,
    });

    // Compare submitted token with stored hashes
    let matchedToken = null;

    for (const storedToken of storedTokens) {
      const isMatch = await bcrypt.compare(
        token,
        storedToken.token
      );

      if (isMatch) {
        matchedToken = storedToken;
        break;
      }
    }

    if (
      !matchedToken ||
      new Date(matchedToken.expiresAt) <= new Date()
    ) {
      await transaction.rollback();

      return res.status(401).json({
        success: false,
        message: "Invalid or expired refresh token",
      });
    }

    // Check user
    const user = await User.findByPk(decoded.id, { transaction });

    if (!user || user.status !== "ACTIVE") {
      await transaction.rollback();

      return res.status(401).json({
        success: false,
        message: "User account is not active",
      });
    }

    // Generate new tokens
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    // Hash new refresh token
    const hashedToken = await bcrypt.hash(newRefreshToken, 10);

    // Decode new refresh token expiry
    const decodedToken = jwt.decode(newRefreshToken);

    // Revoke old refresh token
    matchedToken.revoked = true;
    await matchedToken.save({ transaction });

    // Save new refresh token
    await RefreshToken.create(
      {
        userId: user.id,
        token: hashedToken,
        expiresAt: new Date(decodedToken.exp * 1000),
      },
      { transaction }
    );

    await transaction.commit();

    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      data: {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      },
    });
  } catch (error) {
    await transaction.rollback();

    console.error("Refresh token error:", error);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired refresh token",
    });
  }
};

// ================= LOGOUT =================
const logout = async (req, res) => {
  try {
    const { refreshToken: token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Refresh token is required",
      });
    }

    // Verify refresh token
    const decoded = jwt.verify(token, REFRESH_TOKEN_SECRET);

    // Find active refresh tokens
    const storedTokens = await RefreshToken.findAll({
      where: {
        userId: decoded.id,
        revoked: false,
      },
    });

    // Find matching hashed token
    let matchedToken = null;

    for (const storedToken of storedTokens) {
      const isMatch = await bcrypt.compare(
        token,
        storedToken.token
      );

      if (isMatch) {
        matchedToken = storedToken;
        break;
      }
    }

    if (!matchedToken) {
      return res.status(401).json({
        success: false,
        message: "Invalid or already revoked refresh token",
      });
    }

    // Revoke refresh token
    matchedToken.revoked = true;
    await matchedToken.save();

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired refresh token",
    });
  }
};
// GET PROFILE
const getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ["id", "name", "email", "phone", "role", "status", "createdAt"],
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      data: user,
    });
  } catch (error) {
    console.error("Get profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching profile",
    });
  }
};

// UPDATE PROFILE
const updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name is required",
      });
    }

    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.name = name.trim();
    user.phone = phone || null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while updating profile",
    });
  }
};

// CHANGE PASSWORD
const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Old password and new password are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters",
      });
    }

    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      oldPassword,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(400).json({
        success: false,
        message: "Old password is incorrect",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error("Change password error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while changing password",
    });
  }
};


// ================= EXPORTS =================
module.exports = {
  register,
  login,
  refreshToken,
  logout,
  getProfile,
  updateProfile,
  changePassword,
};
