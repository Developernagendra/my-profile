import { Router } from "express";
import * as experienceController from "../controllers/experienceController.js";
import { optionalAuth, requireAdmin } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { experienceSchema, experienceUpdateSchema } from "../validators/schemas.js";

const router = Router();

router.get("/", optionalAuth, experienceController.listExperience);
router.post("/", ...requireAdmin, validate(experienceSchema), experienceController.createExperience);
router.put("/:id", ...requireAdmin, validate(experienceUpdateSchema), experienceController.updateExperience);
router.delete("/:id", ...requireAdmin, experienceController.deleteExperience);

export default router;
