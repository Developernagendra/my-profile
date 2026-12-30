import { Router } from "express";
import * as educationController from "../controllers/educationController.js";
import { optionalAuth, requireAdmin } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { educationSchema, educationUpdateSchema } from "../validators/schemas.js";

const router = Router();

router.get("/", optionalAuth, educationController.listEducation);
router.post("/", ...requireAdmin, validate(educationSchema), educationController.createEducation);
router.put("/:id", ...requireAdmin, validate(educationUpdateSchema), educationController.updateEducation);
router.delete("/:id", ...requireAdmin, educationController.deleteEducation);

export default router;
