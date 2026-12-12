
const express = require("express");
const router = express.Router();

// Controllers
const {
  register,
  login,
  refreshToken,
  logout,
  getProfile,
  updateProfile,
  changePassword,
} = require("../controllers/authController");

// Middlewares
const authMiddleware = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validateMiddleware");

const {
  generalLimiter,
  authLimiter,
} = require("../middlewares/rateLimitMiddleware");

// Validators
const {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  updateProfileSchema,
  changePasswordSchema,
} = require("../validators/authValidator");

// CUSTOMER REGISTRATION
router.post(
  "/register",
  authLimiter,
  validate(registerSchema),
  register
);

// CUSTOMER LOGIN
router.post(
  "/login",
  authLimiter,
  validate(loginSchema),
  login
);

// REFRESH ACCESS AND REFRESH TOKENS
router.post(
  "/refresh-token",
  generalLimiter,
  validate(refreshTokenSchema),
  refreshToken
);

// CUSTOMER LOGOUT
router.post("/logout", authMiddleware, logout);

// GET CUSTOMER PROFILE
router.get("/profile", authMiddleware, getProfile);

// UPDATE CUSTOMER PROFILE
router.put(
  "/profile",
  authMiddleware,
  validate(updateProfileSchema),
  updateProfile
);

// CHANGE CUSTOMER PASSWORD
router.put(
  "/change-password",
  authMiddleware,
  validate(changePasswordSchema),
  changePassword
);

module.exports = router;
