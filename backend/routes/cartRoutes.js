import { Router } from "express";

import {
  addCartItemHandler,
  clearCartHandler,
  getCartHandler,
  removeCartItemHandler,
  updateCartItemHandler,
} from "../controllers/cartController.js";
import { optionalAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", optionalAuth, getCartHandler);
router.post("/add", optionalAuth, addCartItemHandler);
router.put("/update/:id", optionalAuth, updateCartItemHandler);
router.delete("/remove/:id", optionalAuth, removeCartItemHandler);
router.delete("/clear", optionalAuth, clearCartHandler);

export default router;
