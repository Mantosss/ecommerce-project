
const User = require("./User");
const Category = require("./Category");
const Product = require("./Product");
const ProductImage = require("./ProductImage");
const ProductVariant = require("./ProductVariant");
const RefreshToken = require("./RefreshToken");
const Cart = require("./Cart");
const CartItem = require("./CartItem");
const Wishlist = require("./Wishlist");
const Address = require("./Address");
const Order = require("./Order");
const OrderItem = require("./OrderItem");

// User relationships
User.hasMany(RefreshToken, { foreignKey: "userId", as: "refreshTokens" });
RefreshToken.belongsTo(User, { foreignKey: "userId", as: "user" });

User.hasOne(Cart, { foreignKey: "userId", as: "cart" });
Cart.belongsTo(User, { foreignKey: "userId", as: "user" });

User.hasMany(Wishlist, { foreignKey: "userId", as: "wishlistItems" });
Wishlist.belongsTo(User, { foreignKey: "userId", as: "user" });

User.hasMany(Address, { foreignKey: "userId", as: "addresses" });
Address.belongsTo(User, { foreignKey: "userId", as: "user" });

User.hasMany(Order, { foreignKey: "userId", as: "orders" });
Order.belongsTo(User, { foreignKey: "userId", as: "user" });

// Category and Product
Category.hasMany(Product, { foreignKey: "categoryId", as: "products" });
Product.belongsTo(Category, { foreignKey: "categoryId", as: "category" });

// Product relationships
Product.hasMany(ProductImage, { foreignKey: "productId", as: "images" });
ProductImage.belongsTo(Product, { foreignKey: "productId", as: "product" });

Product.hasMany(ProductVariant, { foreignKey: "productId", as: "variants" });
ProductVariant.belongsTo(Product, { foreignKey: "productId", as: "product" });

// Cart relationships
Cart.hasMany(CartItem, { foreignKey: "cartId", as: "items" });
CartItem.belongsTo(Cart, { foreignKey: "cartId", as: "cart" });

Product.hasMany(CartItem, { foreignKey: "productId", as: "cartItems" });
CartItem.belongsTo(Product, { foreignKey: "productId", as: "product" });

ProductVariant.hasMany(CartItem, { foreignKey: "variantId", as: "cartItems" });
CartItem.belongsTo(ProductVariant, { foreignKey: "variantId", as: "variant" });

// Wishlist relationships
Product.hasMany(Wishlist, { foreignKey: "productId", as: "wishlistItems" });
Wishlist.belongsTo(Product, { foreignKey: "productId", as: "product" });

// Address and Order
Address.hasMany(Order, { foreignKey: "addressId", as: "orders" });
Order.belongsTo(Address, { foreignKey: "addressId", as: "address" });

// Order relationships
Order.hasMany(OrderItem, { foreignKey: "orderId", as: "items" });
OrderItem.belongsTo(Order, { foreignKey: "orderId", as: "order" });

Product.hasMany(OrderItem, { foreignKey: "productId", as: "orderItems" });
OrderItem.belongsTo(Product, { foreignKey: "productId", as: "product" });

ProductVariant.hasMany(OrderItem, { foreignKey: "variantId", as: "orderItems" });
OrderItem.belongsTo(ProductVariant, { foreignKey: "variantId", as: "variant" });

module.exports = {
  User,
  Category,
  Product,
  ProductImage,
  ProductVariant,
  RefreshToken,
  Cart,
  CartItem,
  Wishlist,
  Address,
  Order,
  OrderItem,
};
