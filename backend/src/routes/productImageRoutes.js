const express = require("express");
const router = express.Router();

const {
  uploadProductImage,
  getProductImages,
  deleteProductImage,
} = require("../controllers/productImageController");

const upload = require("../middlewares/uploadMiddleware");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");

// UPLOAD PRODUCT IMAGE
router.post(
  "/:productId",
  authMiddleware,
  roleMiddleware("ADMIN"),
  upload.single("image"),
  uploadProductImage
);
// GET ALL IMAGES OF A PRODUCT
router.get(
  "/:productId",
  getProductImages
);
// DELETE PRODUCT IMAGE (ADMIN ONLY)
router.delete(
  "/:imageId",
  authMiddleware,
  roleMiddleware("ADMIN"),
  deleteProductImage
);

module.exports = router;