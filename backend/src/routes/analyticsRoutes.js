import { Router } from "express";
import * as analyticsController from "../controllers/analyticsController.js";
import { requireAdmin } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { analyticsTrackSchema } from "../validators/schemas.js";

const router = Router();

router.post("/track", validate(analyticsTrackSchema), analyticsController.trackEvent);
router.get("/public-stats", analyticsController.getPublicStats);
router.get("/dashboard", ...requireAdmin, analyticsController.getDashboardSummary);

export default router;
