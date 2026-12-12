const { Product, ProductVariant } = require("../models");

// CREATE PRODUCT VARIANT
const createProductVariant = async (productId, variantData) => {
  const product = await Product.findByPk(productId);

  if (!product || product.status !== "ACTIVE") {
    throw new Error("Active product not found");
  }

  const { color, size, price, stock, sku } = variantData;

  // Check duplicate SKU
  const existingVariant = await ProductVariant.findOne({
    where: { sku },
  });

  if (existingVariant) {
    throw new Error("SKU already exists");
  }

  const variant = await ProductVariant.create({
    productId,
    color,
    size,
    price,
    stock: stock || 0,
    sku,
  });

  return variant;
};

// GET ALL VARIANTS OF A PRODUCT
const getProductVariants = async (productId) => {
  const product = await Product.findByPk(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  const variants = await ProductVariant.findAll({
    where: { productId },
    order: [["createdAt", "DESC"]],
  });

  return variants;
};

// UPDATE PRODUCT VARIANT
const updateProductVariant = async (variantId, variantData) => {
  const variant = await ProductVariant.findByPk(variantId);

  if (!variant) {
    throw new Error("Product variant not found");
  }

  if (variantData.sku && variantData.sku !== variant.sku) {
    const existingVariant = await ProductVariant.findOne({
      where: { sku: variantData.sku },
    });

    if (existingVariant) {
      throw new Error("SKU already exists");
    }
  }

  await variant.update(variantData);

  return variant;
};

// DELETE PRODUCT VARIANT
const deleteProductVariant = async (variantId) => {
  const variant = await ProductVariant.findByPk(variantId);

  if (!variant) {
    throw new Error("Product variant not found");
  }

  await variant.destroy();

  return variant;
};

module.exports = {
  createProductVariant,
  getProductVariants,
  updateProductVariant,
  deleteProductVariant,
};