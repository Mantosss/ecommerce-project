const {
  addToCart,
  getCart,
  updateCartItem,
  removeCartItem,
} = require("../services/cartService");

// ADD PRODUCT TO CART
const addCartItem = async (req, res) => {
  try {
    const { productId, variantId, quantity } = req.body;

    const cartItem = await addToCart(
      req.user.id,
      productId,
      variantId,
      quantity
    );

    res.status(201).json({
      success: true,
      message: "Product added to cart successfully",
      data: cartItem,
    });
  } catch (error) {
    const statusCode =
      error.message === "Active product not found" ||
      error.message === "Product variant not found" ? 404 :
      error.message === "Insufficient stock" ? 400 : 500;

    res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
};

// GET CUSTOMER CART
const getMyCart = async (req, res) => {
  try {
    const cart = await getCart(req.user.id);

    res.status(200).json({
      success: true,
      message: "Cart fetched successfully",
      data: cart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE CART ITEM QUANTITY
const updateCart = async (req, res) => {
  try {
    const { quantity } = req.body;

    const cartItem = await updateCartItem(
      req.user.id,
      req.params.itemId,
      quantity
    );

    res.status(200).json({
      success: true,
      message: "Cart item updated successfully",
      data: cartItem,
    });
  } catch (error) {
    const statusCode =
      error.message === "Cart not found" ||
      error.message === "Cart item not found" ||
      error.message === "Active product not found" ||
      error.message === "Product variant not found" ? 404 :
      error.message === "Insufficient stock" ||
      error.message === "Quantity must be at least 1" ? 400 : 500;

    res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
};

// REMOVE CART ITEM
const removeCart = async (req, res) => {
  try {
    const cartItem = await removeCartItem(
      req.user.id,
      req.params.itemId
    );

    res.status(200).json({
      success: true,
      message: "Cart item removed successfully",
      data: cartItem,
    });
  } catch (error) {
    const statusCode =
      error.message === "Cart not found" ||
      error.message === "Cart item not found" ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addCartItem,
  getMyCart,
  updateCart,
  removeCart,
};