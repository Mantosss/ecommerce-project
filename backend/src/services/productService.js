const { Product, Category } = require("../models");
const { Op } = require("sequelize");

// CREATE PRODUCT
const createProduct = async (productData) => {
  const {
    categoryId,
    name,
    description,
    brand,
    basePrice,
    discountPrice,
    sku,
    stock,
  } = productData;

  // Check category
  const category = await Category.findOne({
    where: {
      id: categoryId,
      status: "ACTIVE",
    },
  });

  if (!category) {
    throw new Error("Active category not found");
  }

  // Generate slug
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  // Check duplicate slug
  const existingProduct = await Product.findOne({
    where: { slug },
  });

  if (existingProduct) {
    throw new Error("Product already exists");
  }

  // Check duplicate SKU
  const existingSKU = await Product.findOne({
    where: { sku },
  });

  if (existingSKU) {
    throw new Error("SKU already exists");
  }

  // Create product
  return await Product.create({
    categoryId,
    name: name.trim(),
    slug,
    description,
    brand,
    basePrice,
    discountPrice,
    sku,
    stock,
  });
};

// GET ALL PRODUCTS WITH PAGINATION AND SEARCH
// GET ALL PRODUCTS WITH PAGINATION, SEARCH, SORTING AND FILTERING
const getAllProducts = async (
  page = 1,
  limit = 10,
  search = "",
  sortBy = "createdAt",
  order = "DESC",
  categoryId = "",
  minPrice = "",
maxPrice = "",
brand = "",
) => {
  // Calculate pagination offset
  const offset = (page - 1) * limit;

  // Only show active products
  const whereCondition = {
    status: "ACTIVE",
  };

  // Search by product name or brand
  if (search) {
    whereCondition[Op.or] = [
      {
        name: {
          [Op.like]: `%${search}%`,
        },
      },
      {
        brand: {
          [Op.like]: `%${search}%`,
        },
      },
    ];
  }

  // Filter products by category
  if (categoryId) {
    whereCondition.categoryId = categoryId;
  }
  // Filter products by minimum price
if (minPrice !== "") {
  whereCondition.basePrice = {
    ...whereCondition.basePrice,
    [Op.gte]: Number(minPrice),
  };
}

// Filter products by maximum price
if (maxPrice !== "") {
  whereCondition.basePrice = {
    ...whereCondition.basePrice,
    [Op.lte]: Number(maxPrice),
  };
}
// Filter products by brand
if (brand) {
  whereCondition.brand = {
    [Op.like]: `%${brand}%`,
  };
}

  // Allowed sorting fields
  const allowedSortFields = [
    "name",
    "basePrice",
    "createdAt",
    "rating",
  ];

  // Validate sorting field
  if (!allowedSortFields.includes(sortBy)) {
    sortBy = "createdAt";
  }

  // Validate sorting order
  order = order.toUpperCase() === "ASC" ? "ASC" : "DESC";

  // Fetch products and total count
  const { count, rows } = await Product.findAndCountAll({
    where: whereCondition,
    order: [[sortBy, order]],
    limit: Number(limit),
    offset: Number(offset),
  });

  // Return products with pagination information
  return {
    totalProducts: count,
    totalPages: Math.ceil(count / limit),
    currentPage: Number(page),
    products: rows,
  };
};
// GET PRODUCT BY ID
const getProductById = async (id) => {
  const product = await Product.findOne({
    where: {
      id,
      status: "ACTIVE",
    },
  });

  if (!product) {
    throw new Error("Product not found");
  }

  return product;
};
// UPDATE PRODUCT
const updateProduct = async (id, productData) => {
  const product = await Product.findByPk(id);

  if (!product) {
    throw new Error("Product not found");
  }

  const {
    categoryId,
    name,
    description,
    brand,
    basePrice,
    discountPrice,
    sku,
    stock,
  } = productData;

  // Check category if provided
  if (categoryId !== undefined) {
    const category = await Category.findOne({
      where: {
        id: categoryId,
        status: "ACTIVE",
      },
    });

    if (!category) {
      throw new Error("Active category not found");
    }

    product.categoryId = categoryId;
  }

  // Update name and slug
  if (name !== undefined) {
    const newName = name.trim();

    const slug = newName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const existingProduct = await Product.findOne({
      where: { slug },
    });

    if (existingProduct && existingProduct.id !== product.id) {
      throw new Error("Product already exists");
    }

    product.name = newName;
    product.slug = slug;
  }

  // Check duplicate SKU
  if (sku !== undefined && sku !== product.sku) {
    const existingSKU = await Product.findOne({
      where: { sku },
    });

    if (existingSKU) {
      throw new Error("SKU already exists");
    }

    product.sku = sku;
  }

  if (description !== undefined) product.description = description;
  if (brand !== undefined) product.brand = brand;
  if (basePrice !== undefined) product.basePrice = basePrice;
  if (discountPrice !== undefined) product.discountPrice = discountPrice;
  if (stock !== undefined) product.stock = stock;

  await product.save();

  return product;
};
// DELETE PRODUCT (SOFT DELETE)
const deleteProduct = async (id) => {
  const product = await Product.findByPk(id);

  if (!product) {
    throw new Error("Product not found");
  }

  product.status = "INACTIVE";
  await product.save();

  return product;
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};