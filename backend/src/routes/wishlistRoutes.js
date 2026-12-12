
const express = require("express");
const router = express.Router();

// Controllers
const {
  addWishlistItem,
  getMyWishlist,
  removeWishlistItem,
} = require("../controllers/wishlistController");

// Middlewares
const authMiddleware = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validateMiddleware");

// Validators
const {
  addToWishlistSchema,
} = require("../validators/wishlistValidator");

// ADD PRODUCT TO WISHLIST
router.post(
  "/",
  authMiddleware,
  validate(addToWishlistSchema),
  addWishlistItem
);

// GET CUSTOMER WISHLIST
router.get("/", authMiddleware, getMyWishlist);

// REMOVE PRODUCT FROM WISHLIST
router.delete("/:wishlistId", authMiddleware, removeWishlistItem);

module.exports = router;
