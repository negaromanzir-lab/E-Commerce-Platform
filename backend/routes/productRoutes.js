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
import { optionalAuth, protect } from "../middleware/auth.js";

const router = Router();

router.get("/", getProducts);
router.get("/my-products", protect, getMyProducts);
router.post("/add", optionalAuth, addProduct);

router.get("/category/:category", getCategoryProducts);
router.get("/category/:category/:subCategory", getSubCategoryProducts);

router.get("/:id", getProduct);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

export default router;
