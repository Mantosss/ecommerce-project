
const Joi = require("joi");


// CREATE PRODUCT VARIANT VALIDATION
const createProductVariantSchema = Joi.object({
  color: Joi.string().trim().max(50).allow("", null),

  size: Joi.string().trim().max(50).allow("", null),

  price: Joi.number().positive().required(),

  stock: Joi.number().integer().min(0).required(),

  sku: Joi.string().trim().min(2).max(100).required(),
});

// UPDATE PRODUCT VARIANT VALIDATION
const updateProductVariantSchema = Joi.object({
  color: Joi.string().trim().max(50).allow("", null),

  size: Joi.string().trim().max(50).allow("", null),

  price: Joi.number().positive(),

  stock: Joi.number().integer().min(0),

  sku: Joi.string().trim().min(2).max(100),
}).min(1);

module.exports = {
  createProductVariantSchema,
  updateProductVariantSchema,
};
