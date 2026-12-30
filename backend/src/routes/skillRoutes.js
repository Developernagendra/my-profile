import { Router } from "express";
import * as skillController from "../controllers/skillController.js";
import { optionalAuth, requireAdmin } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { skillSchema, skillUpdateSchema } from "../validators/schemas.js";

const router = Router();

router.get("/", optionalAuth, skillController.listSkills);
router.post("/", ...requireAdmin, validate(skillSchema), skillController.createSkill);
router.put("/:id", ...requireAdmin, validate(skillUpdateSchema), skillController.updateSkill);
router.delete("/:id", ...requireAdmin, skillController.deleteSkill);

export default router;
