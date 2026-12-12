
const {
  createProductVariant,
  getProductVariants,
  updateProductVariant,
  deleteProductVariant,
} = require("../services/productVariantService");

// CREATE PRODUCT VARIANT
const createVariant = async (req, res) => {
  try {
    const variant = await createProductVariant(
      req.params.productId,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Product variant created successfully",
      data: variant,
    });
  } catch (error) {
    res.status(
      error.message === "Active product not found" ? 404 :
      error.message === "SKU already exists" ? 409 : 500
    ).json({
      success: false,
      message: error.message,
    });
  }
};

// GET PRODUCT VARIANTS
const getVariants = async (req, res) => {
  try {
    const variants = await getProductVariants(req.params.productId);

    res.status(200).json({
      success: true,
      message: "Product variants fetched successfully",
      data: variants,
    });
  } catch (error) {
    res.status(
      error.message === "Product not found" ? 404 : 500
    ).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE PRODUCT VARIANT
const updateVariant = async (req, res) => {
  try {
    const variant = await updateProductVariant(
      req.params.variantId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Product variant updated successfully",
      data: variant,
    });
  } catch (error) {
    res.status(
      error.message === "Product variant not found" ? 404 :
      error.message === "SKU already exists" ? 409 : 500
    ).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE PRODUCT VARIANT
const deleteVariant = async (req, res) => {
  try {
    const variant = await deleteProductVariant(req.params.variantId);

    res.status(200).json({
      success: true,
      message: "Product variant deleted successfully",
      data: variant,
    });
  } catch (error) {
    res.status(
      error.message === "Product variant not found" ? 404 : 500
    ).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createVariant,
  getVariants,
  updateVariant,
  deleteVariant,
};
