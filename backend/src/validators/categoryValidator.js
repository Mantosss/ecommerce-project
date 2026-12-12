const Joi = require("joi");

// CREATE CATEGORY VALIDATION
const createCategorySchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),

  description: Joi.string().allow("", null),

  image: Joi.string().uri().allow("", null),
});

// UPDATE CATEGORY VALIDATION
const updateCategorySchema = Joi.object({
  name: Joi.string().trim().min(2).max(100),

  description: Joi.string().allow("", null),

  image: Joi.string().uri().allow("", null),
}).min(1);

module.exports = {
  createCategorySchema,
  updateCategorySchema,
};