
const Joi = require("joi");

// CREATE PRODUCT VALIDATION
const createProductSchema = Joi.object({
  categoryId: Joi.number().integer().positive().required(),

  name: Joi.string().trim().min(2).max(150).required(),

  description: Joi.string().allow("", null),

  brand: Joi.string().trim().allow("", null),

  basePrice: Joi.number().positive().required(),

  discountPrice: Joi.number()
    .min(0)
    .allow(null)
    .less(Joi.ref("basePrice")),

  sku: Joi.string().trim().min(2).max(100).required(),

  stock: Joi.number().integer().min(0).required(),
});

// UPDATE PRODUCT VALIDATION
const updateProductSchema = Joi.object({
  categoryId: Joi.number().integer().positive(),

  name: Joi.string().trim().min(2).max(150),

  description: Joi.string().allow("", null),

  brand: Joi.string().trim().allow("", null),

  basePrice: Joi.number().positive(),

  discountPrice: Joi.number().min(0).allow(null),

  sku: Joi.string().trim().min(2).max(100),

  stock: Joi.number().integer().min(0),
}).min(1);

module.exports = {
  createProductSchema,
  updateProductSchema,
};
