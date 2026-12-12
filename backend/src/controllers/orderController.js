const { placeOrder,
    getMyOrders,
    getOrderById,
    cancelOrder,
    updateOrderStatus,
    getAllOrders,
} = require("../services/orderService");

// PLACE CUSTOMER ORDER
const createOrder = async (req, res) => {
  try {
    const { addressId, paymentMethod } = req.body;

    const order = await placeOrder(
      req.user.id,
      addressId,
      paymentMethod
    );

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: order,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
// GET CUSTOMER ORDER HISTORY
const getOrders = async (req, res) => {
  try {
    const orders = await getMyOrders(req.user.id);

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ORDER DETAILS BY ID
const getOrderDetails = async (req, res) => {
  try {
    const order = await getOrderById(
      req.user.id,
      req.params.id
    );

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    res.status(error.message === "Order not found" ? 404 : 500).json({
      success: false,
      message: error.message,
    });
  }
};

// CANCEL CUSTOMER ORDER
const cancelCustomerOrder = async (req, res) => {
  try {
    const order = await cancelOrder(
      req.user.id,
      req.params.id
    );

    res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      data: order,
    });
  } catch (error) {
    const statusCode =
      error.message === "Order not found" ? 404 :
      error.message === "Only pending orders can be cancelled" ? 400 :
      500;

    res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
};

// ADMIN UPDATE ORDER STATUS
const changeOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;

    const order = await updateOrderStatus(
      req.params.id,
      orderStatus
    );

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: order,
    });
  } catch (error) {
    const statusCode =
      error.message === "Order not found" ? 404 :
      error.message === "Invalid order status" ? 400 :
      500;

    res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
};

// ADMIN GET ALL ORDERS
const getAllOrdersList = async (req, res) => {
  try {
    const orders = await getAllOrders();

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
module.exports = {
  createOrder,
  getOrders,
  getOrderDetails,
  cancelCustomerOrder,
  changeOrderStatus,
  getAllOrdersList,
};