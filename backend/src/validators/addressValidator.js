
const Joi = require("joi");

// ADD ADDRESS VALIDATION
const createAddressSchema = Joi.object({
  fullName: Joi.string().trim().min(3).max(100).required(),

  phone: Joi.string()
    .pattern(/^[0-9]{10,15}$/)
    .required(),

  addressLine: Joi.string().trim().min(5).max(255).required(),

  city: Joi.string().trim().min(2).max(100).required(),

  state: Joi.string().trim().min(2).max(100).required(),

  postalCode: Joi.string().trim().min(3).max(15).required(),

  country: Joi.string().trim().min(2).max(100).required(),

  isDefault: Joi.boolean().default(false),
});

// UPDATE ADDRESS VALIDATION
const updateAddressSchema = Joi.object({
  fullName: Joi.string().trim().min(3).max(100),

  phone: Joi.string().pattern(/^[0-9]{10,15}$/),

  addressLine: Joi.string().trim().min(5).max(255),

  city: Joi.string().trim().min(2).max(100),

  state: Joi.string().trim().min(2).max(100),

  postalCode: Joi.string().trim().min(3).max(15),

  country: Joi.string().trim().min(2).max(100),

  isDefault: Joi.boolean(),
}).min(1);


module.exports = {
  createAddressSchema,
  updateAddressSchema,
};
