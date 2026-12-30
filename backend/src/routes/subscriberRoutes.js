import { Router } from "express";
import * as subscriberController from "../controllers/subscriberController.js";
import { requireAdmin } from "../middlewares/auth.js";
import { contactLimiter } from "../middlewares/rateLimiter.js";
import { validate } from "../middlewares/validate.js";
import { subscriberSchema } from "../validators/schemas.js";

const router = Router();

router.post("/", contactLimiter, validate(subscriberSchema), subscriberController.subscribe);
router.get("/", ...requireAdmin, subscriberController.listSubscribers);
router.delete("/:id", ...requireAdmin, subscriberController.deleteSubscriber);

export default router;
