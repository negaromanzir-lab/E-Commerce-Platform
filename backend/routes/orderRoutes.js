import { Router } from "express";

import {
  createOrder,
  deleteOrder,
  getMyOrders,
  getOrders,
  getSingleOrder,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { adminOnly, protect } from "../middleware/auth.js";

const router = Router();

router.post("/create", protect, createOrder);
router.get("/my-orders", protect, getMyOrders);
router.get("/", protect, adminOnly, getOrders);
router.put("/status/:id", protect, adminOnly, updateOrderStatus);
router.delete("/:id", protect, adminOnly, deleteOrder);
router.get("/:id", protect, getSingleOrder);

export default router;
