
const express = require("express");
const router = express.Router();

// Controllers
const {
  addCartItem,
  getMyCart,
  updateCart,
  removeCart,
} = require("../controllers/cartController");

// Middlewares
const authMiddleware = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validateMiddleware");

// Validators
const {
  addToCartSchema,
  updateCartItemSchema,
} = require("../validators/cartValidator");

// ADD PRODUCT TO CART
router.post(
  "/",
  authMiddleware,
  validate(addToCartSchema),
  addCartItem
);

// GET CUSTOMER CART
router.get(
  "/",
  authMiddleware,
  getMyCart
);

// UPDATE CART ITEM
router.put(
  "/:itemId",
  authMiddleware,
  validate(updateCartItemSchema),
  updateCart
);

// REMOVE CART ITEM
router.delete(
  "/:itemId",
  authMiddleware,
  removeCart
);

module.exports = router;
