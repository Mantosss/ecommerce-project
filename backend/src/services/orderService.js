
const {
  Order,
  OrderItem,
  Cart,
  CartItem,
  Product,
  ProductVariant,
  Address,
} = require("../models");

const { sequelize } = require("../config/database");

// PLACE CUSTOMER ORDER
const placeOrder = async (userId, addressId, paymentMethod = "COD") => {
  const transaction = await sequelize.transaction();

  try {
    // CHECK CUSTOMER ADDRESS
    const address = await Address.findOne({
      where: {
        id: addressId,
        userId,
      },
      transaction,
    });

    if (!address) {
      throw new Error("Delivery address not found");
    }

    // GET CUSTOMER CART
    const cart = await Cart.findOne({
      where: { userId },
      include: [
        {
          model: CartItem,
          include: [Product, ProductVariant],
        },
      ],
      transaction,
    });

    if (!cart || !cart.CartItems || cart.CartItems.length === 0) {
      throw new Error("Your cart is empty");
    }

    // CALCULATE ORDER TOTAL
    let totalAmount = 0;

    for (const item of cart.CartItems) {
      const product = item.Product;
      const variant = item.ProductVariant;

      if (!product || product.status !== "ACTIVE") {
        throw new Error("One or more products are unavailable");
      }

      const price = variant
        ? Number(variant.price)
        : Number(product.discountPrice || product.basePrice);

      if (!Number.isFinite(price) || price < 0) {
        throw new Error("Invalid product price");
      }

      totalAmount += price * item.quantity;
    }

    // CREATE ORDER
    const order = await Order.create(
      {
        userId,
        addressId,
        orderNumber: `ORD-${Date.now()}`,
        totalAmount,
        paymentMethod,
        paymentStatus: "PENDING",
        orderStatus: "PENDING",
      },
      { transaction }
    );

    // CREATE ORDER ITEMS
    for (const item of cart.CartItems) {
      const product = item.Product;
      const variant = item.ProductVariant;

      const price = variant
        ? Number(variant.price)
        : Number(product.discountPrice || product.basePrice);

      const subtotal = price * item.quantity;

      await OrderItem.create(
        {
          orderId: order.id,
          productId: product.id,
          variantId: variant ? variant.id : null,
          productName: product.name,
          quantity: item.quantity,
          price,
          subtotal,
        },
        { transaction }
      );
    }

    // REDUCE PRODUCT STOCK
    for (const item of cart.CartItems) {
      const product = await Product.findByPk(item.productId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!product) {
        throw new Error("Product not found");
      }

      if (item.variantId) {
        const variant = await ProductVariant.findByPk(item.variantId, {
          transaction,
          lock: transaction.LOCK.UPDATE,
        });

        if (!variant || variant.stock < item.quantity) {
          throw new Error("Insufficient variant stock");
        }

        await variant.update(
          { stock: variant.stock - item.quantity },
          { transaction }
        );
      } else {
        if (product.stock < item.quantity) {
          throw new Error("Insufficient product stock");
        }

        await product.update(
          { stock: product.stock - item.quantity },
          { transaction }
        );
      }
    }

    // CLEAR CUSTOMER CART
    await CartItem.destroy({
      where: {
        cartId: cart.id,
      },
      transaction,
    });

    // COMMIT TRANSACTION
    await transaction.commit();

    return order;

  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};
// GET CUSTOMER ORDER HISTORY
const getMyOrders = async (userId) => {
  const orders = await Order.findAll({
    where: { userId },
    include: [
      {
        model: OrderItem,
      },
    ],
    order: [["createdAt", "DESC"]],
  });

  return orders;
};
// GET ORDER DETAILS BY ID
const getOrderById = async (userId, orderId) => {
  const order = await Order.findOne({
    where: {
      id: orderId,
      userId,
    },
    include: [
      {
        model: OrderItem,
      },
    ],
  });

  if (!order) {
    throw new Error("Order not found");
  }

  return order;
};
// CANCEL CUSTOMER ORDER
const cancelOrder = async (userId, orderId) => {
  const transaction = await sequelize.transaction();

  try {
    const order = await Order.findOne({
      where: {
        id: orderId,
        userId,
      },
      include: [{ model: OrderItem }],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!order) {
      throw new Error("Order not found");
    }

    if (order.orderStatus !== "PENDING") {
      throw new Error("Only pending orders can be cancelled");
    }

    // RESTORE PRODUCT STOCK
    for (const item of order.OrderItems) {
      if (item.variantId) {
        const variant = await ProductVariant.findByPk(
          item.variantId,
          {
            transaction,
            lock: transaction.LOCK.UPDATE,
          }
        );

        if (variant) {
          await variant.increment("stock", {
            by: item.quantity,
            transaction,
          });
        }
      } else {
        const product = await Product.findByPk(item.productId, {
          transaction,
          lock: transaction.LOCK.UPDATE,
        });

        if (product) {
          await product.increment("stock", {
            by: item.quantity,
            transaction,
          });
        }
      }
    }

    // UPDATE ORDER STATUS
    await order.update(
      { orderStatus: "CANCELLED" },
      { transaction }
    );

    await transaction.commit();

    return order;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

// ADMIN UPDATE ORDER STATUS
const updateOrderStatus = async (orderId, orderStatus) => {
  const order = await Order.findByPk(orderId);

  if (!order) {
    throw new Error("Order not found");
  }

  const allowedStatuses = [
    "PENDING",
    "CONFIRMED",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
  ];

  if (!allowedStatuses.includes(orderStatus)) {
    throw new Error("Invalid order status");
  }

  await order.update({ orderStatus });

  return order;
};
// ADMIN GET ALL ORDERS
const getAllOrders = async () => {
  const orders = await Order.findAll({
    include: [
      {
        model: OrderItem,
      },
    ],
    order: [["createdAt", "DESC"]],
  });

  return orders;
};

// EXPORT FUNCTIONS
module.exports = {
  placeOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  updateOrderStatus,
  getAllOrders,
};
