import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config/api";

function Home() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [productImages, setProductImages] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/products`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to fetch products");
        }

        const fetchedProducts = result.data.products || [];
        setProducts(fetchedProducts);

        const imageResults = await Promise.all(
          fetchedProducts.map(async (product) => {
            const imageResponse = await fetch(
              `${API_BASE_URL}/product-images/${product.id}`
            );

            const imageResult = await imageResponse.json();

            return {
              productId: product.id,
              images: imageResponse.ok
                ? imageResult.data || []
                : [],
            };
          })
        );

        const imageMap = {};

        imageResults.forEach((item) => {
          imageMap[item.productId] = item.images;
        });

        setProductImages(imageMap);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) {
    return <h2>Loading products...</h2>;
  }

  return (
    <div className="app">
      <h1>Welcome to Our Store</h1>

      <h2>Our Products</h2>

      {error && <p>{error}</p>}

      {products.length === 0 ? (
        <p>No products available.</p>
      ) : (
        <div>
          {products.map((product) => {
            const images = productImages[product.id] || [];

            const primaryImage =
              images.find((image) => image.isPrimary) || images[0];

            return (
              <div key={product.id} className="product-item">
                {primaryImage ? (
                  <img
                    src={primaryImage.imageUrl}
                    alt={product.name}
                    width="150"
                    height="150"
                    style={{ objectFit: "contain" }}
                  />
                ) : (
                  <p>No image available</p>
                )}

                <h3>{product.name}</h3>

                <p>Brand: {product.brand || "N/A"}</p>

                <p>
                  Price: ₹{product.discountPrice ?? product.basePrice}
                </p>

                <p>Stock: {product.stock}</p>

                <button
                  onClick={() =>
                    navigate(`/product/${product.id}`)
                  }
                >
                  View Details
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Home;