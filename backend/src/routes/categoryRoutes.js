
const express = require("express");
const router = express.Router();

// Controllers
const {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

// Middlewares
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const validate = require("../middlewares/validateMiddleware");

// Validators
const {
  createCategorySchema,
  updateCategorySchema,
} = require("../validators/categoryValidator");

// PUBLIC ROUTES

// Get all categories
router.get("/", getAllCategories);

// Get category by ID
router.get("/:id", getCategoryById);

// ADMIN ROUTES

// Create category
router.post(
  "/",
  authMiddleware,
  roleMiddleware("ADMIN"),
  validate(createCategorySchema),
  createCategory
);

// Update category
router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("ADMIN"),
  validate(updateCategorySchema),
  updateCategory
);

// Delete category
router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("ADMIN"),
  deleteCategory
);

module.exports = router;
