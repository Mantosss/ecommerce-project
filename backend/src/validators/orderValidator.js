
const Joi = require("joi");

// PLACE ORDER VALIDATION
const createOrderSchema = Joi.object({
  addressId: Joi.number().integer().positive().required(),

  paymentMethod: Joi.string()
    .valid("COD", "CARD", "UPI")
    .default("COD"),
});


// UPDATE ORDER STATUS VALIDATION
const updateOrderStatusSchema = Joi.object({
  orderStatus: Joi.string()
    .valid("PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED")
    .required(),
});


module.exports = {
  createOrderSchema,
  updateOrderStatusSchema,
};
