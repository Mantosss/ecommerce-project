const { Product, ProductImage } = require("../models");
const uploadToCloudinary = require("../utils/cloudinaryUpload");

const uploadProductImage = async (productId, file) => {
  // Check whether product exists
  const product = await Product.findByPk(productId);

  if (!product || product.status !== "ACTIVE") {
    throw new Error("Active product not found");
  }

  // Check whether file exists
  if (!file) {
    throw new Error("Please select an image");
  }

  // Upload image to Cloudinary
  const uploadedImage = await uploadToCloudinary(file.buffer);

  try {
    // Check whether this is the first image
    const existingImages = await ProductImage.count({
      where: { productId },
    });

    // Save image details in MySQL
    const productImage = await ProductImage.create({
      productId,
      imageUrl: uploadedImage.imageUrl,
      publicId: uploadedImage.publicId,
      isPrimary: existingImages === 0,
    });

    return productImage;
  } catch (error) {
    // Remove Cloudinary image if database saving fails
    await require("../config/cloudinary").uploader.destroy(
      uploadedImage.publicId
    );

    throw error;
  }
};
// GET ALL IMAGES OF A PRODUCT
const getProductImages = async (productId) => {
  const product = await Product.findByPk(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  const images = await ProductImage.findAll({
    where: { productId },
    order: [
      ["isPrimary", "DESC"],
      ["createdAt", "DESC"],
    ],
  });

  return images;
};
// DELETE PRODUCT IMAGE
const deleteProductImage = async (imageId) => {
  const image = await ProductImage.findByPk(imageId);

  if (!image) {
    throw new Error("Product image not found");
  }

  // Delete image from Cloudinary
  const cloudinary = require("../config/cloudinary");

  await cloudinary.uploader.destroy(image.publicId);

  // Delete image record from MySQL
  await image.destroy();

  return image;
};

module.exports = {
  uploadProductImage,
  getProductImages,
  deleteProductImage,
};