import {
  createOrder as createOrderRecord,
  deleteOrder as deleteOrderRecord,
  getAllOrders,
  getOrderById,
  getOrdersByUser,
  ORDER_STATUSES,
  updateOrderStatus as updateOrderStatusRecord,
} from "../models/Order.js";
import { clearCart } from "../models/Cart.js";

// ================= My Orders =================

export const getMyOrders = async (req, res) => {
  try {
    const user =
      req.user?.role === "admin"
        ? req.query.user || req.user.id
        : req.user?.id || req.query.user;

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User ID is required.",
      });
    }

    const orders = await getOrdersByUser(user);

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.log("My Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= Get Single Order =================

export const getSingleOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await getOrderById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const ownerId =
      typeof order.user === "object" ? order.user?._id : order.user;
    if (req.user && req.user.role !== "admin" && String(ownerId) !== req.user.id) {
      return res
        .status(403)
        .json({ success: false, message: "Access denied." });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.log("Get Single Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= Create Order =================

export const createOrder = async (req, res) => {
  try {
    const userId = req.user?.id || req.body.user;
    const {
      items,
      shippingAddress,
      totalAmount,
      paymentMethod = "Stripe",
    } = req.body;

    if (!userId) {
      return res
        .status(401)
        .json({ success: false, message: "Please log in to place an order." });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "Your order has no items." });
    }

    const address = shippingAddress || {};
    if (
      !address.fullName ||
      !address.mobileNumber ||
      !address.completeAddress ||
      !address.pincode
    ) {
      return res.status(400).json({
        success: false,
        message: "A complete shipping address is required.",
      });
    }

    const computedTotal = items.reduce(
      (sum, item) =>
        sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
      0,
    );

    const order = await createOrderRecord({
      userId,
      items,
      shippingAddress: address,
      totalAmount: Number(totalAmount) || computedTotal,
      paymentMethod,
      paymentStatus: "Pending",
    });

    // The cart has been converted into an order, so clear the server-side cart.
    if (req.user?.id) await clearCart(req.user.id);

    return res.status(201).json({
      success: true,
      message: "Order created successfully.",
      order,
    });
  } catch (error) {
    console.log("Create Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= Get All Orders =================

export const getOrders = async (_req, res) => {
  try {
    const orders = await getAllOrders();

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.log("Get All Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= Update Order Status =================

export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus } = req.body;

    if (!ORDER_STATUSES.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    const order = await getOrderById(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const updated = await updateOrderStatusRecord(id, orderStatus);

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      order: updated,
    });
  } catch (error) {
    console.log("Update Order Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const deleteOrder = async (req, res) => {
  try {
    const order = await deleteOrderRecord(req.params.id);
    if (!order)
      return res
        .status(404)
        .json({ success: false, message: "Order not found." });
    return res
      .status(200)
      .json({ success: true, message: "Order deleted successfully." });
  } catch (error) {
    console.log("Delete Order Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};
