import { Router } from "express";

import {
  addProduct,
  deleteProduct,
  getCategoryProducts,
  getMyProducts,
  getProduct,
  getProducts,
  getSubCategoryProducts,
  updateProduct,
} from "../controllers/productController.js";
import { adminOnly, protect } from "../middleware/auth.js";

const router = Router();

router.get("/", getProducts);
router.get("/my-products", protect, adminOnly, getMyProducts);
router.post("/add", protect, adminOnly, addProduct);

router.get("/category/:category", getCategoryProducts);
router.get("/category/:category/:subCategory", getSubCategoryProducts);

router.get("/:id", getProduct);
router.put("/:id", protect, adminOnly, updateProduct);
router.delete("/:id", protect, adminOnly, deleteProduct);

export default router;
