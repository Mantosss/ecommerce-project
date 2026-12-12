const {
  Cart,
  CartItem,
  Product,
  ProductVariant,
} = require("../models");

// GET OR CREATE USER CART
const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({
    where: { userId },
  });

  if (!cart) {
    cart = await Cart.create({
      userId,
    });
  }

  return cart;
};

// ADD PRODUCT TO CART
const addToCart = async (userId, productId, variantId, quantity) => {
  const cart = await getOrCreateCart(userId);

  const product = await Product.findByPk(productId);

  if (!product || product.status !== "ACTIVE") {
    throw new Error("Active product not found");
  }

  let variant = null;

  if (variantId) {
    variant = await ProductVariant.findOne({
      where: {
        id: variantId,
        productId,
      },
    });

    if (!variant) {
      throw new Error("Product variant not found");
    }
  }

  const availableStock = variant ? variant.stock : product.stock;

  const existingItem = await CartItem.findOne({
    where: {
      cartId: cart.id,
      productId,
      variantId: variantId || null,
    },
  });

  const newQuantity = existingItem
    ? existingItem.quantity + quantity
    : quantity;

  if (newQuantity > availableStock) {
    throw new Error("Insufficient stock");
  }

  if (existingItem) {
    existingItem.quantity = newQuantity;
    await existingItem.save();
    return existingItem;
  }

  const cartItem = await CartItem.create({
    cartId: cart.id,
    productId,
    variantId: variantId || null,
    quantity,
  });

  return cartItem;
};

// GET CUSTOMER CART
const getCart = async (userId) => {
  const cart = await Cart.findOne({
    where: { userId },
    include: [
      {
        model: CartItem,
        include: [
          Product,
          ProductVariant,
        ],
      },
    ],
  });

  if (!cart) {
    return {
      items: [],
      totalAmount: 0,
    };
  }

  let totalAmount = 0;

  cart.CartItems.forEach((item) => {
    const price = item.ProductVariant
      ? Number(item.ProductVariant.price)
      : Number(item.Product.basePrice);

    totalAmount += price * item.quantity;
  });

  return {
    cart,
    totalAmount,
  };
};

// UPDATE CART ITEM QUANTITY
const updateCartItem = async (userId, itemId, quantity) => {
  const cart = await Cart.findOne({
    where: { userId },
  });

  if (!cart) {
    throw new Error("Cart not found");
  }

  const cartItem = await CartItem.findOne({
    where: {
      id: itemId,
      cartId: cart.id,
    },
  });

  if (!cartItem) {
    throw new Error("Cart item not found");
  }

  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error("Quantity must be at least 1");
  }

  const product = await Product.findByPk(cartItem.productId);

  if (!product || product.status !== "ACTIVE") {
    throw new Error("Active product not found");
  }

  let availableStock = product.stock;

  if (cartItem.variantId) {
    const variant = await ProductVariant.findByPk(
      cartItem.variantId
    );

    if (!variant) {
      throw new Error("Product variant not found");
    }

    availableStock = variant.stock;
  }

  if (quantity > availableStock) {
    throw new Error("Insufficient stock");
  }

  cartItem.quantity = quantity;
  await cartItem.save();

  return cartItem;
};
// REMOVE CART ITEM
const removeCartItem = async (userId, itemId) => {
  const cart = await Cart.findOne({
    where: { userId },
  });

  if (!cart) {
    throw new Error("Cart not found");
  }

  const cartItem = await CartItem.findOne({
    where: {
      id: itemId,
      cartId: cart.id,
    },
  });

  if (!cartItem) {
    throw new Error("Cart item not found");
  }

  await cartItem.destroy();

  return cartItem;
};

module.exports = {
  getOrCreateCart,
  addToCart,
  getCart,
  updateCartItem,
  removeCartItem,
};
