import { Router } from "express";

import { upload, uploadImage } from "../controllers/uploadController.js";
import { adminOnly, protect } from "../middleware/auth.js";

const router = Router();

router.post("/", protect, adminOnly, upload.single("image"), uploadImage);

export default router;
