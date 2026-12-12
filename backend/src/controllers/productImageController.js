const productImageService = require("../services/productImageService");

// UPLOAD PRODUCT IMAGE
const uploadProductImage = async (req, res) => {
  try {
    const productImage = await productImageService.uploadProductImage(
      req.params.productId,
      req.file
    );

    return res.status(201).json({
      success: true,
      message: "Product image uploaded successfully",
      data: productImage,
    });
  } catch (error) {
    console.error("Product image upload error:", error);

    if (
      error.message === "Active product not found" ||
      error.message === "Please select an image"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong while uploading product image",
    });
  }
};
// GET ALL IMAGES OF A PRODUCT
const getProductImages = async (req, res) => {
  try {
    const images = await productImageService.getProductImages(
      req.params.productId
    );

    return res.status(200).json({
      success: true,
      message: "Product images fetched successfully",
      data: images,
    });
  } catch (error) {
    console.error("Get product images error:", error);

    if (error.message === "Product not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching product images",
    });
  }
};
// DELETE PRODUCT IMAGE
const deleteProductImage = async (req, res) => {
  try {
    const image = await productImageService.deleteProductImage(
      req.params.imageId
    );

    return res.status(200).json({
      success: true,
      message: "Product image deleted successfully",
      data: image,
    });
  } catch (error) {
    console.error("Delete product image error:", error);

    if (error.message === "Product image not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong while deleting product image",
    });
  }
};

module.exports = {
  uploadProductImage,
  getProductImages,
  deleteProductImage,
};