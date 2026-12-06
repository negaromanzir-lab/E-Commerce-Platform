import { Router } from "express";

import { upload, uploadImage } from "../controllers/uploadController.js";

const router = Router();

router.post("/", upload.single("image"), uploadImage);

export default router;
