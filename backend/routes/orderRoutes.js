import { Router } from "express";

import {
  createOrder,
  deleteOrder,
  getMyOrders,
  getOrders,
  getSingleOrder,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { optionalAuth, protect } from "../middleware/auth.js";

const router = Router();

router.post("/create", optionalAuth, createOrder);
router.get("/my-orders", optionalAuth, getMyOrders);
router.get("/", getOrders);
router.put("/status/:id", updateOrderStatus);
router.delete("/:id", deleteOrder);
router.get("/:id", optionalAuth, getSingleOrder);

export default router;
