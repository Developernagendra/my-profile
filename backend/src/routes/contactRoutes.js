import { Router } from "express";
import * as contactController from "../controllers/contactController.js";
import { requireAdmin } from "../middlewares/auth.js";
import { contactLimiter } from "../middlewares/rateLimiter.js";
import { validate } from "../middlewares/validate.js";
import { contactSchema, contactStatusSchema } from "../validators/schemas.js";

const router = Router();

router.post("/", contactLimiter, validate(contactSchema), contactController.submitContact);
router.get("/", ...requireAdmin, contactController.listMessages);
router.patch("/:id", ...requireAdmin, validate(contactStatusSchema), contactController.updateMessageStatus);
router.delete("/:id", ...requireAdmin, contactController.deleteMessage);

export default router;
