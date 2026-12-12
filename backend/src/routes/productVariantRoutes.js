
const express = require("express");
const router = express.Router();

// Controllers
const {
  createVariant,
  getVariants,
  updateVariant,
  deleteVariant,
} = require("../controllers/productVariantController");

// Middlewares
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const validate = require("../middlewares/validateMiddleware");

// Validators
const {
  createProductVariantSchema,
  updateProductVariantSchema,
} = require("../validators/productVariantValidator");

// GET ALL VARIANTS
router.get("/:productId", getVariants);

// CREATE VARIANT (ADMIN ONLY)
router.post(
  "/:productId",
  authMiddleware,
  roleMiddleware("ADMIN"),
  validate(createProductVariantSchema),
  createVariant
);

// UPDATE VARIANT (ADMIN ONLY)
router.put(
  "/:variantId",
  authMiddleware,
  roleMiddleware("ADMIN"),
  validate(updateProductVariantSchema),
  updateVariant
);

// DELETE VARIANT (ADMIN ONLY)
router.delete(
  "/:variantId",
  authMiddleware,
  roleMiddleware("ADMIN"),
  deleteVariant
);

module.exports = router;
