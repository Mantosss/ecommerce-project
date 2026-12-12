const Joi = require("joi");

// USER REGISTRATION VALIDATION
const registerSchema = Joi.object({
  name: Joi.string().trim().min(3).max(50).required(),

  email: Joi.string().email().required(),

  password: Joi.string().min(8).required(),

  phone: Joi.string()
    .pattern(/^[0-9]{10,15}$/)
    .allow("", null),
});

// USER LOGIN VALIDATION
const loginSchema = Joi.object({
  email: Joi.string().email().required(),

  password: Joi.string().required(),
});
// REFRESH TOKEN VALIDATION
const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required(),
});
// UPDATE PROFILE VALIDATION
const updateProfileSchema = Joi.object({
  name: Joi.string().trim().min(3).max(50),

  email: Joi.string().email(),

  phone: Joi.string()
    .pattern(/^[0-9]{10,15}$/)
    .allow("", null),
}).min(1);

// CHANGE PASSWORD VALIDATION
const changePasswordSchema = Joi.object({
  oldPassword: Joi.string().required(),

  newPassword: Joi.string().min(8).required(),
}).with("oldPassword", "newPassword");

module.exports = {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  updateProfileSchema,
  changePasswordSchema,
};