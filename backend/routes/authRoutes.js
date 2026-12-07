import { Router } from "express";

import {
  adminLogin,
  adminSetup,
  forgotPassword,
  getAdminStatus,
  getCurrentUser,
  login,
  register,
  resetPassword,
} from "../controllers/authController.js";
import { optionalAuth, protect } from "../middleware/auth.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/admin-status", getAdminStatus);
router.post("/admin-setup", adminSetup);
router.post("/admin-login", adminLogin);
router.get("/me", protect, getCurrentUser);
router.get("/current-user", optionalAuth, getCurrentUser);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

export default router;
