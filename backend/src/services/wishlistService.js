const { Wishlist, Product } = require("../models");

// ADD PRODUCT TO WISHLIST
const addToWishlist = async (userId, productId) => {
  const product = await Product.findByPk(productId);

  if (!product || product.status !== "ACTIVE") {
    throw new Error("Active product not found");
  }

  const existingItem = await Wishlist.findOne({
    where: {
      userId,
      productId,
    },
  });

  if (existingItem) {
    throw new Error("Product already in wishlist");
  }

  const wishlistItem = await Wishlist.create({
    userId,
    productId,
  });

  return wishlistItem;
};

// GET CUSTOMER WISHLIST
const getWishlist = async (userId) => {
  const wishlist = await Wishlist.findAll({
    where: { userId },
    include: [
      {
        model: Product,
      },
    ],
    order: [["createdAt", "DESC"]],
  });

  return wishlist;
};

// REMOVE PRODUCT FROM WISHLIST
const removeFromWishlist = async (userId, wishlistId) => {
  const wishlistItem = await Wishlist.findOne({
    where: {
      id: wishlistId,
      userId,
    },
  });

  if (!wishlistItem) {
    throw new Error("Wishlist item not found");
  }

  await wishlistItem.destroy();

  return wishlistItem;
};

module.exports = {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
};