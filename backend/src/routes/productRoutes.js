const express = require("express");
const router = express.Router();
const validate = require("../middlewares/validateMiddleware");

const {
  createProductSchema,
  updateProductSchema,
} = require("../validators/productValidator");
const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");

// CREATE PRODUCT - ADMIN ONLY
router.post(
  "/",
  authMiddleware,
  roleMiddleware("ADMIN"),
  validate(createProductSchema),
  createProduct
);
router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("ADMIN"),
  validate(updateProductSchema),
  updateProduct
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("ADMIN"),
  deleteProduct
);
// GET ALL PRODUCTS - PUBLIC
router.get("/", getAllProducts);
// GET PRODUCT BY ID - PUBLIC
router.get("/:id", getProductById);

module.exports = router;