import { Router } from "express";
import * as settingsController from "../controllers/settingsController.js";
import { requireAdmin } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { settingsUpdateSchema } from "../validators/schemas.js";

const router = Router();

router.get("/", settingsController.getSettings);
router.get("/admin", ...requireAdmin, settingsController.getAdminSettings);
router.put("/", ...requireAdmin, validate(settingsUpdateSchema), settingsController.updateSettings);
router.put("/draft", ...requireAdmin, validate(settingsUpdateSchema), settingsController.saveDraftSettings);
router.post("/publish", ...requireAdmin, settingsController.publishDraftSettings);
router.delete("/draft", ...requireAdmin, settingsController.discardDraftSettings);

export default router;
