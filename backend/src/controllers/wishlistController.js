const {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
} = require("../services/wishlistService");

// ADD PRODUCT TO WISHLIST
const addWishlistItem = async (req, res) => {
  try {
    const { productId } = req.body;

    const wishlistItem = await addToWishlist(
      req.user.id,
      productId
    );

    res.status(201).json({
      success: true,
      message: "Product added to wishlist successfully",
      data: wishlistItem,
    });
  } catch (error) {
    const statusCode =
      error.message === "Active product not found" ? 404 :
      error.message === "Product already in wishlist" ? 409 : 500;

    res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
};

// GET CUSTOMER WISHLIST
const getMyWishlist = async (req, res) => {
  try {
    const wishlist = await getWishlist(req.user.id);

    res.status(200).json({
      success: true,
      message: "Wishlist fetched successfully",
      data: wishlist,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// REMOVE PRODUCT FROM WISHLIST
const removeWishlistItem = async (req, res) => {
  try {
    const wishlistItem = await removeFromWishlist(
      req.user.id,
      req.params.wishlistId
    );

    res.status(200).json({
      success: true,
      message: "Product removed from wishlist successfully",
      data: wishlistItem,
    });
  } catch (error) {
    res.status(
      error.message === "Wishlist item not found" ? 404 : 500
    ).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addWishlistItem,
  getMyWishlist,
  removeWishlistItem,
};