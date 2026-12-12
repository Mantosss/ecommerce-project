
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const authMiddleware = require("./middlewares/authMiddleware");
const roleMiddleware = require("./middlewares/roleMiddleware");
const errorMiddleware = require("./middlewares/errorMiddleware");
const { generalLimiter } = require("./middlewares/rateLimitMiddleware");

const authRoutes = require("./routes/authRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const productRoutes = require("./routes/productRoutes");
const productImageRoutes = require("./routes/productImageRoutes");
const productVariantRoutes = require("./routes/productVariantRoutes");
const cartRoutes = require("./routes/cartRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const addressRoutes = require("./routes/addressRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();

// MIDDLEWARE
app.use(helmet());
// CORS CONFIGURATION
const corsOptions = {
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// GENERAL RATE LIMIT
app.use(generalLimiter);

// HOME ROUTE
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "E-commerce API is running!",
  });
});

// AUTH TEST ROUTES
app.get("/api/v1/auth/profile-test", authMiddleware, (req, res) => {
  res.status(200).json({
    success: true,
    message: "You accessed a protected route!",
    user: req.user,
  });
});

app.get(
  "/api/v1/auth/customer-test",
  authMiddleware,
  roleMiddleware(["CUSTOMER"]),
  (req, res) => {
    res.json({
      success: true,
      message: "Customer access granted!",
    });
  }
);

app.get(
  "/api/v1/auth/admin-test",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  (req, res) => {
    res.json({
      success: true,
      message: "Admin access granted!",
    });
  }
);

// API ROUTES
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/product-images", productImageRoutes);
app.use("/api/v1/product-variants", productVariantRoutes);
app.use("/api/v1/cart", cartRoutes);
app.use("/api/v1/wishlist", wishlistRoutes);
app.use("/api/v1/addresses", addressRoutes);
app.use("/api/v1/orders", orderRoutes);

// 404 HANDLER
// TEMPORARY ERROR TEST ROUTE
app.get("/api/v1/error-test", (req, res, next) => {
  const error = new Error("Testing global error handler");
  next(error);
});
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// GLOBAL ERROR HANDLER
app.use(errorMiddleware);

module.exports = app;
