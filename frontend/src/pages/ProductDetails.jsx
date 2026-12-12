import { useEffect, useState } from "react";
import API_BASE_URL from "../config/api";

function ProductDetails() {
  const id = window.location.pathname.split("/")[2];

  const [product, setProduct] = useState(null);
  const [images, setImages] = useState([]);
  const [variants, setVariants] = useState([]);
  const [selectedVariant, setSelectedVariant] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        const [productResponse, imageResponse, variantResponse] =
          await Promise.all([
            fetch(`${API_BASE_URL}/products/${id}`),
            fetch(`${API_BASE_URL}/product-images/${id}`),
            fetch(`${API_BASE_URL}/product-variants/${id}`),
          ]);

        const productResult = await productResponse.json();
        const imageResult = await imageResponse.json();
        const variantResult = await variantResponse.json();

        if (!productResponse.ok) {
          throw new Error(
            productResult.message || "Failed to fetch product"
          );
        }

        setProduct(productResult.data);

        setImages(
          imageResponse.ok && Array.isArray(imageResult.data)
            ? imageResult.data
            : []
        );

        setVariants(
          variantResponse.ok && Array.isArray(variantResult.data)
            ? variantResult.data
            : []
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetails();
  }, [id]);

  const addToCart = async () => {
    try {
      setAddingToCart(true);
      setMessage("");
      setError("");

      const token = sessionStorage.getItem("customerAccessToken");

      if (!token) {
        setError("Please login as a customer before adding products to cart.");
        return;
      }

      const selected = variants.find(
        (variant) => variant.id === Number(selectedVariant)
      );

      const availableStock = selected
        ? selected.stock
        : product.stock;

      if (Number(quantity) > availableStock) {
        setError("Requested quantity exceeds available stock.");
        return;
      }

      const response = await fetch(`${API_BASE_URL}/cart`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: Number(id),
          variantId: selectedVariant
            ? Number(selectedVariant)
            : null,
          quantity: Number(quantity),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to add product to cart");
      }

      setMessage(result.message || "Product added to cart successfully!");
      setQuantity(1);
    } catch (err) {
      setError(err.message);
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) return <h2>Loading product details...</h2>;

  if (error && !product) return <p>{error}</p>;

  if (!product) return <p>Product not found.</p>;

  const selectedVariantData = variants.find(
    (variant) => variant.id === Number(selectedVariant)
  );

  const currentStock = selectedVariantData
    ? selectedVariantData.stock
    : product.stock;

  const currentPrice = selectedVariantData
    ? selectedVariantData.price
    : product.discountPrice ?? product.basePrice;

  return (
    <div className="app">
      <h1>{product.name}</h1>

      {images.map((image) => (
        <img
          key={image.id}
          src={image.imageUrl}
          alt={product.name}
          width="200"
          style={{ objectFit: "contain", margin: "10px" }}
        />
      ))}

      <p>Brand: {product.brand || "N/A"}</p>

      <p>
        Description: {product.description || "No description available"}
      </p>

      <p>Price: ₹{currentPrice}</p>

      <p>Stock: {currentStock}</p>

      <h2>Available Variants</h2>

      {variants.length === 0 ? (
        <p>No variants available.</p>
      ) : (
        <>
          <select
            value={selectedVariant}
            onChange={(e) => setSelectedVariant(e.target.value)}
          >
            <option value="">Select a variant</option>

            {variants.map((variant) => (
              <option key={variant.id} value={variant.id}>
                {variant.color || "Default"} - {variant.size || "Standard"}
                {" | "}₹{variant.price}
                {" | "}Stock: {variant.stock}
              </option>
            ))}
          </select>

          {selectedVariantData && (
            <p>
              Selected: {selectedVariantData.color || "N/A"} /{" "}
              {selectedVariantData.size || "N/A"}
            </p>
          )}
        </>
      )}

      <h2>Quantity</h2>

      <input
        type="number"
        min="1"
        max={currentStock}
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
      />

      <br />
      <br />

      <button
        onClick={addToCart}
        disabled={
          addingToCart ||
          currentStock < 1 ||
          Number(quantity) < 1 ||
          Number(quantity) > currentStock
        }
      >
        {addingToCart ? "Adding..." : "Add to Cart"}
      </button>

      {message && <p style={{ color: "green" }}>{message}</p>}

      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}

export default ProductDetails;