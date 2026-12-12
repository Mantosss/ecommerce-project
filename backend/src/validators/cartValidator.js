
const Joi = require("joi");

// ADD TO CART VALIDATION
const addToCartSchema = Joi.object({
  productId: Joi.number().integer().positive().required(),

  variantId: Joi.number().integer().positive().allow(null),

  quantity: Joi.number().integer().min(1).required(),
});

// UPDATE CART ITEM VALIDATION
const updateCartItemSchema = Joi.object({
  quantity: Joi.number().integer().min(1).required(),
});

module.exports = {
  addToCartSchema,
  updateCartItemSchema,
};
