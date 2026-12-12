
const Joi = require("joi");

// ADD TO WISHLIST VALIDATION
const addToWishlistSchema = Joi.object({
  productId: Joi.number().integer().positive().required(),
});

module.exports = {
  addToWishlistSchema,
};
