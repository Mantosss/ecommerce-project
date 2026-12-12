const { Category } = require("../models");

// CREATE CATEGORY
const createCategory = async (categoryData) => {
  const { name, description, image } = categoryData;

  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const existingCategory = await Category.findOne({
    where: { slug },
  });

  if (existingCategory) {
    throw new Error("Category already exists");
  }

  return await Category.create({
    name: name.trim(),
    slug,
    description,
    image,
  });
};

// GET ALL ACTIVE CATEGORIES
const getAllCategories = async () => {
  return await Category.findAll({
    where: {
      status: "ACTIVE",
    },
    order: [["createdAt", "DESC"]],
  });
};
// GET CATEGORY BY ID
const getCategoryById = async (id) => {
  const category = await Category.findByPk(id);

  if (!category) {
    throw new Error("Category not found");
  }

  return category;
};

// UPDATE CATEGORY
const updateCategory = async (id, categoryData) => {
  const category = await Category.findByPk(id);

  if (!category) {
    throw new Error("Category not found");
  }

  const { name, description, image } = categoryData;

  if (name) {
    const newName = name.trim();

    const slug = newName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const existingCategory = await Category.findOne({
      where: { slug },
    });

    if (existingCategory && existingCategory.id !== category.id) {
      throw new Error("Category already exists");
    }

    category.name = newName;
    category.slug = slug;
  }

  if (description !== undefined) {
    category.description = description;
  }

  if (image !== undefined) {
    category.image = image;
  }

  await category.save();

  return category;
};

// DELETE CATEGORY (SOFT DELETE)
const deleteCategory = async (id) => {
  const category = await Category.findByPk(id);

  if (!category) {
    throw new Error("Category not found");
  }

  category.status = "INACTIVE";

  await category.save();

  return category;
};
module.exports = {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory
};