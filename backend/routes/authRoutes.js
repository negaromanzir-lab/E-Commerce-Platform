import { Router } from "express";

import {
  forgotPassword,
  getCurrentUser,
  login,
  register,
  resetPassword,
} from "../controllers/authController.js";
import { optionalAuth, protect } from "../middleware/auth.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getCurrentUser);
router.get("/current-user", optionalAuth, getCurrentUser);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

export default router;
