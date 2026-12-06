import { Router } from "express";

import {
  confirmCheckoutSession,
  createCheckoutSession,
} from "../controllers/paymentController.js";

const router = Router();

router.post("/checkout", createCheckoutSession);
router.get("/confirm/:sessionId", confirmCheckoutSession);

export default router;
