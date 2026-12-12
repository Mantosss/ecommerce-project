
const express = require("express");
const router = express.Router();

// Controllers
const {
  createOrder,
  getOrders,
  getOrderDetails,
  cancelCustomerOrder,
  changeOrderStatus,
  getAllOrdersList,
} = require("../controllers/orderController");

// Middlewares
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const validate = require("../middlewares/validateMiddleware");

// Validators
const {
  createOrderSchema,
  updateOrderStatusSchema,
} = require("../validators/orderValidator");

// PLACE CUSTOMER ORDER
router.post(
  "/",
  authMiddleware,
  validate(createOrderSchema),
  createOrder
);

// GET CUSTOMER ORDER HISTORY
router.get("/", authMiddleware, getOrders);

// ADMIN GET ALL ORDERS
// Keep this route before GET /:id
router.get(
  "/admin/all",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  getAllOrdersList
);

// GET ORDER DETAILS BY ID
router.get("/:id", authMiddleware, getOrderDetails);

// CANCEL CUSTOMER ORDER
router.patch("/:id/cancel", authMiddleware, cancelCustomerOrder);

// ADMIN UPDATE ORDER STATUS
router.patch(
  "/:id/status",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  validate(updateOrderStatusSchema),
  changeOrderStatus
);

module.exports = router;
