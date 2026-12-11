import { Router } from "express";

import {
  adminLogin,
  adminSetup,
  changePassword,
  createAdminUser,
  deleteUserByAdmin,
  forgotPassword,
  getAdminStatus,
  getCurrentUser,
  listUsers,
  login,
  register,
  resetPassword,
  updateProfile,
  updateUserRoleByAdmin,
} from "../controllers/authController.js";
import { adminOnly, optionalAuth, protect } from "../middleware/auth.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/admin-status", getAdminStatus);
router.post("/admin-setup", adminSetup);
router.post("/admin-login", adminLogin);
router.get("/me", protect, getCurrentUser);
router.put("/profile", protect, updateProfile);
router.put("/change-password", protect, changePassword);
router.get("/current-user", optionalAuth, getCurrentUser);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

router.get("/users", protect, adminOnly, listUsers);
router.post("/users", protect, adminOnly, createAdminUser);
router.put("/users/:id/role", protect, adminOnly, updateUserRoleByAdmin);
router.delete("/users/:id", protect, adminOnly, deleteUserByAdmin);

export default router;
