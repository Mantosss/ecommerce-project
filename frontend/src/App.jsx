
import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Home from "./pages/Home";
import ProductDetails from "./pages/ProductDetails";
import API_BASE_URL from "./config/api";
import "./App.css";

function App() {
    if (window.location.pathname === "/register") {
  return <Register />;
}

if (window.location.pathname === "/login") {
  return <Login />;
}
if (window.location.pathname === "/home") {
  return <Home />;
}
if (window.location.pathname.startsWith("/product/")) {
  return <ProductDetails />;
}
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [admin, setAdmin] = useState(null);

  // DATA STATES
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [productImages, setProductImages] = useState({});

  // PRODUCT VARIANT STATES
  const [variants, setVariants] = useState([]);
  const [selectedVariantProduct, setSelectedVariantProduct] = useState("");
  const [variantColor, setVariantColor] = useState("");
  const [variantSize, setVariantSize] = useState("");
  const [variantPrice, setVariantPrice] = useState("");
  const [variantStock, setVariantStock] = useState("");
  const [variantSku, setVariantSku] = useState("");

  // CATEGORY FORM STATES
  const [categoryName, setCategoryName] = useState("");
  const [description, setDescription] = useState("");

  // PRODUCT FORM STATES
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [productBrand, setProductBrand] = useState("");
  const [productCategory, setProductCategory] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productDiscountPrice, setProductDiscountPrice] = useState("");
  const [productSku, setProductSku] = useState("");
  const [productStock, setProductStock] = useState("");

  // PRODUCT IMAGE STATES
  const [selectedProduct, setSelectedProduct] = useState("");
  const [productImage, setProductImage] = useState(null);

  // COMMON STATES
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ADMIN LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Login failed");
      }

      if (result.data.user.role !== "ADMIN") {
        throw new Error("Only administrators can access this dashboard.");
      }

      sessionStorage.setItem("accessToken", result.data.accessToken);
      sessionStorage.setItem("refreshToken", result.data.refreshToken);
      sessionStorage.setItem("admin", JSON.stringify(result.data.user));

      setAdmin(result.data.user);
      setSuccess("Login successful!");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // FETCH CATEGORIES
  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/categories`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch categories");
      }

      setCategories(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message);
    }
  };

  // FETCH PRODUCT IMAGES
  const fetchProductImages = async (productId) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/product-images/${productId}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch product images");
      }

      setProductImages((prev) => ({
        ...prev,
        [productId]: result.data || [],
      }));
    } catch (error) {
      console.error("Product image fetch error:", error);
    }
  };

  // FETCH PRODUCTS
  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/products`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch products");
      }

      const fetchedProducts = result.data.products || [];

      setProducts(fetchedProducts);

      fetchedProducts.forEach((product) => {
        fetchProductImages(product.id);
      });
    } catch (err) {
      setError(err.message);
    }
  };
  // FETCH PRODUCT VARIANTS
const fetchProductVariants = async (productId) => {
  if (!productId) {
    setVariants([]);
    return;
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/product-variants/${productId}`
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to fetch product variants");
    }

    setVariants(Array.isArray(result.data) ? result.data : []);
  } catch (err) {
    setError(err.message);
    setVariants([]);
  }
};

  // LOAD DASHBOARD DATA
  useEffect(() => {
    if (admin) {
      fetchCategories();
      fetchProducts();
    }
  }, [admin]);

  // ADD CATEGORY
  const handleAddCategory = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_BASE_URL}/categories`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("accessToken")}`,
        },
        body: JSON.stringify({
          name: categoryName,
          description,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create category");
      }

      setCategoryName("");
      setDescription("");
      setSuccess("Category created successfully!");

      await fetchCategories();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // EDIT CATEGORY
  const handleEditCategory = async (category) => {
    const newName = window.prompt(
      "Enter category name:",
      category.name
    );

    if (newName === null) return;

    if (!newName.trim()) {
      setError("Category name is required.");
      return;
    }

    const newDescription = window.prompt(
      "Enter category description:",
      category.description || ""
    );

    if (newDescription === null) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/categories/${category.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${sessionStorage.getItem("accessToken")}`,
          },
          body: JSON.stringify({
            name: newName.trim(),
            description: newDescription,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update category");
      }

      setSuccess("Category updated successfully!");
      await fetchCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  // DELETE CATEGORY
  const handleDeleteCategory = async (categoryId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/categories/${categoryId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("accessToken")}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete category");
      }

      setSuccess("Category deleted successfully!");
      await fetchCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  // ADD PRODUCT
  const handleAddProduct = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_BASE_URL}/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("accessToken")}`,
        },
        body: JSON.stringify({
          categoryId: Number(productCategory),
          name: productName,
          description: productDescription,
          brand: productBrand,
          basePrice: Number(productPrice),
          discountPrice:
            productDiscountPrice === ""
              ? null
              : Number(productDiscountPrice),
          sku: productSku,
          stock: Number(productStock),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create product");
      }

      setProductName("");
      setProductDescription("");
      setProductBrand("");
      setProductCategory("");
      setProductPrice("");
      setProductDiscountPrice("");
      setProductSku("");
      setProductStock("");

      setSuccess("Product created successfully!");
      await fetchProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  // CREATE PRODUCT VARIANT
const createVariant = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch(
      `${API_BASE_URL}/product-variants/${selectedVariantProduct}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("accessToken")}`,
        },
        body: JSON.stringify({
          color: variantColor,
          size: variantSize,
          price: Number(variantPrice),
          stock: Number(variantStock),
          sku: variantSku,
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to create variant");
    }

    alert("Product variant created successfully!");

    setVariantColor("");
    setVariantSize("");
    setVariantPrice("");
    setVariantStock("");
    setVariantSku("");

    fetchProductVariants(selectedVariantProduct);
  } catch (err) {
    setError(err.message);
  }
};
// EDIT PRODUCT VARIANT
const editVariant = async (variant) => {
  const newColor = window.prompt("Enter color:", variant.color || "");
  if (newColor === null) return;

  const newSize = window.prompt("Enter size:", variant.size || "");
  if (newSize === null) return;

  const newPrice = window.prompt("Enter price:", variant.price);
  if (newPrice === null) return;

  const newStock = window.prompt("Enter stock:", variant.stock);
  if (newStock === null) return;

  const newSku = window.prompt("Enter SKU:", variant.sku);
  if (newSku === null) return;

  try {
    const response = await fetch(
      `${API_BASE_URL}/product-variants/${variant.id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("accessToken")}`,
        },
        body: JSON.stringify({
          color: newColor,
          size: newSize,
          price: Number(newPrice),
          stock: Number(newStock),
          sku: newSku,
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to update variant");
    }

    setSuccess("Product variant updated successfully!");
    fetchProductVariants(selectedVariantProduct);
  } catch (err) {
    setError(err.message);
  }
};
// DELETE PRODUCT VARIANT
const deleteVariant = async (variantId) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this variant?"
  );

  if (!confirmed) return;

  try {
    const response = await fetch(
      `${API_BASE_URL}/product-variants/${variantId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("accessToken")}`,
        },
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to delete variant");
    }

    setSuccess("Product variant deleted successfully!");

    fetchProductVariants(selectedVariantProduct);
  } catch (err) {
    setError(err.message);
  }
};

  // EDIT PRODUCT
  const handleEditProduct = async (product) => {
    const newName = window.prompt(
      "Enter product name:",
      product.name
    );

    if (newName === null) return;

    if (!newName.trim()) {
      setError("Product name is required.");
      return;
    }

    const newPrice = window.prompt(
      "Enter base price:",
      product.basePrice
    );

    if (newPrice === null) return;

    if (
      newPrice.trim() === "" ||
      !Number.isFinite(Number(newPrice)) ||
      Number(newPrice) <= 0
    ) {
      setError("Please enter a valid product price.");
      return;
    }

    const newStock = window.prompt(
      "Enter stock quantity:",
      product.stock
    );

    if (newStock === null) return;

    if (
      !Number.isInteger(Number(newStock)) ||
      Number(newStock) < 0
    ) {
      setError("Stock must be a non-negative whole number.");
      return;
    }

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/products/${product.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${sessionStorage.getItem("accessToken")}`,
          },
          body: JSON.stringify({
            name: newName.trim(),
            basePrice: Number(newPrice),
            stock: Number(newStock),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update product");
      }

      setSuccess("Product updated successfully!");
      await fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  // DELETE PRODUCT
  const handleDeleteProduct = async (productId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/products/${productId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("accessToken")}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete product");
      }

      setSuccess("Product deleted successfully!");

      setProductImages((prev) => {
        const updated = { ...prev };
        delete updated[productId];
        return updated;
      });

      await fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  // UPLOAD PRODUCT IMAGE
  const handleUploadProductImage = async (e) => {
    e.preventDefault();

    if (!selectedProduct || !productImage) {
      setError("Please select a product and an image.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("image", productImage);

      const response = await fetch(
        `${API_BASE_URL}/product-images/${selectedProduct}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("accessToken")}`,
          },
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Image upload failed");
      }

      // Refresh images after successful upload
      await fetchProductImages(selectedProduct);

      setProductImage(null);
      setSelectedProduct("");

      const fileInput = document.getElementById("product-image-input");

      if (fileInput) {
        fileInput.value = "";
      }

      setSuccess("Product image uploaded successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // LOGOUT
  const handleLogout = () => {
    sessionStorage.clear();

    setAdmin(null);
    setCategories([]);
    setProducts([]);
    setProductImages({});
    setSuccess("");
    setError("");
  };

  // LOGIN PAGE
  if (!admin) {
    return (
      <div className="app">
        <h1>My E-commerce Application</h1>
        <h2>Admin Login</h2>

        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p>{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    );
  }

  // ADMIN DASHBOARD
  return (
    <div className="app">
      <h1>E-commerce Admin Dashboard</h1>

      <h2>Welcome, {admin.name}!</h2>

      <button onClick={handleLogout}>Logout</button>

      {error && <p>{error}</p>}
      {success && <p>{success}</p>}

      <hr />

      {/* CATEGORY MANAGEMENT */}
      <h2>Category Management</h2>

      <h3>Add New Category</h3>

      <form onSubmit={handleAddCategory}>
        <input
          type="text"
          placeholder="Category name"
          value={categoryName}
          onChange={(e) => setCategoryName(e.target.value)}
          required
        />

        <textarea
          placeholder="Category description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Add Category"}
        </button>
      </form>

      <h3>All Categories</h3>

      {categories.length === 0 ? (
        <p>No categories available.</p>
      ) : (
        categories.map((category) => (
          <div key={category.id}>
            <h3>{category.name}</h3>
            <p>{category.description}</p>

            <button onClick={() => handleEditCategory(category)}>
              Edit
            </button>

            <button onClick={() => handleDeleteCategory(category.id)}>
              Delete
            </button>
          </div>
        ))
      )}

      <hr />

      {/* PRODUCT MANAGEMENT */}
      <h2>Product Management</h2>

      <h3>Add New Product</h3>

      <form onSubmit={handleAddProduct}>
        <input
          type="text"
          placeholder="Product name"
          value={productName}
          onChange={(e) => setProductName(e.target.value)}
          required
        />

        <textarea
          placeholder="Product description"
          value={productDescription}
          onChange={(e) => setProductDescription(e.target.value)}
        />

        <input
          type="text"
          placeholder="Brand"
          value={productBrand}
          onChange={(e) => setProductBrand(e.target.value)}
        />

        <select
          value={productCategory}
          onChange={(e) => setProductCategory(e.target.value)}
          required
        >
          <option value="">Select Category</option>

          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Base price"
          min="0.01"
          step="0.01"
          value={productPrice}
          onChange={(e) => setProductPrice(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Discount price (optional)"
          min="0"
          step="0.01"
          value={productDiscountPrice}
          onChange={(e) => setProductDiscountPrice(e.target.value)}
        />

        <input
          type="text"
          placeholder="SKU (unique product code)"
          value={productSku}
          onChange={(e) => setProductSku(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Stock quantity"
          min="0"
          step="1"
          value={productStock}
          onChange={(e) => setProductStock(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Add Product"}
        </button>
      </form>

      <hr />

      {/* PRODUCT VARIANT MANAGEMENT */}
<h2>Product Variant Management</h2>

<h3>Add Product Variant</h3>

<form onSubmit={createVariant}>
  <select
    value={selectedVariantProduct}
    onChange={(e) => {
      setSelectedVariantProduct(e.target.value);
      fetchProductVariants(e.target.value);
    }}
    required
  >
    <option value="">Select Product</option>

    {products.map((product) => (
      <option key={product.id} value={product.id}>
        {product.name}
      </option>
    ))}
  </select>

  <input
    type="text"
    placeholder="Color (e.g. Black)"
    value={variantColor}
    onChange={(e) => setVariantColor(e.target.value)}
  />

  <input
    type="text"
    placeholder="Size (e.g. 128GB)"
    value={variantSize}
    onChange={(e) => setVariantSize(e.target.value)}
  />

  <input
    type="number"
    placeholder="Variant price"
    min="0.01"
    step="0.01"
    value={variantPrice}
    onChange={(e) => setVariantPrice(e.target.value)}
    required
  />

  <input
    type="number"
    placeholder="Stock quantity"
    min="0"
    step="1"
    value={variantStock}
    onChange={(e) => setVariantStock(e.target.value)}
    required
  />

  <input
    type="text"
    placeholder="Variant SKU (unique code)"
    value={variantSku}
    onChange={(e) => setVariantSku(e.target.value)}
    required
  />

  <button type="submit">
    Add Variant
  </button>
</form>
<h3>Available Variants</h3>

{variants.length === 0 ? (
  <p>No variants available for this product.</p>
) : (
  variants.map((variant) => (
    <div key={variant.id} className="product-item">
      <p>Color: {variant.color || "N/A"}</p>
      <p>Size: {variant.size || "N/A"}</p>
      <p>Price: ₹{variant.price}</p>
      <p>Stock: {variant.stock}</p>
      <p>SKU: {variant.sku}</p>
      <button onClick={() => editVariant(variant)}>
  Edit Variant
</button>
      <button onClick={() => deleteVariant(variant.id)}>
  Delete Variant
</button>
    </div>
  ))
)}

      {/* PRODUCT IMAGE UPLOAD */}
      <h2>Upload Product Image</h2>

      <form onSubmit={handleUploadProductImage}>
        <select
          value={selectedProduct}
          onChange={(e) => setSelectedProduct(e.target.value)}
          required
        >
          <option value="">Select Product</option>

          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name}
            </option>
          ))}
        </select>

        <input
          id="product-image-input"
          type="file"
          accept="image/*"
          onChange={(e) => setProductImage(e.target.files[0] || null)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Uploading..." : "Upload Image"}
        </button>
      </form>

      <hr />

      {/* ALL PRODUCTS */}
      <h3>All Products</h3>

      <button onClick={fetchProducts}>
        Refresh Products
      </button>

      {products.length === 0 ? (
        <p>No products available.</p>
      ) : (
        products.map((product) => {
          const images = productImages[product.id] || [];

          const primaryImage =
            images.find((image) => image.isPrimary) || images[0];

          return (
            <div
              key={product.id}
              className="product-item"
            >
              {primaryImage ? (
                <img
                  src={primaryImage.imageUrl}
                  alt={product.name}
                  width="150"
                  height="150"
                  style={{
                    objectFit: "contain",
                    borderRadius: "8px",
                    display: "block",
                    marginBottom: "10px",
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "150px",
                    height: "150px",
                    backgroundColor: "#eeeeee",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: "10px",
                    borderRadius: "8px",
                  }}
                >
                  No Image
                </div>
              )}

              <h3>{product.name}</h3>

              <p>Brand: {product.brand || "N/A"}</p>
              <p>Price: ₹{product.basePrice}</p>

              <p>
                Discount Price: ₹{product.discountPrice ?? "N/A"}
              </p>

              <p>Stock: {product.stock}</p>

              <button onClick={() => handleEditProduct(product)}>
                Edit Product
              </button>

              <button onClick={() => handleDeleteProduct(product.id)}>
                Delete Product
              </button>
            </div>
          );
        })
      )}
    </div>
  );
}

export default App;
