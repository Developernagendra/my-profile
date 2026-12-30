import { Router } from "express";
import * as projectController from "../controllers/projectController.js";
import { optionalAuth, requireAdmin } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { projectSchema, projectUpdateSchema } from "../validators/schemas.js";

const router = Router();

router.get("/", optionalAuth, projectController.listProjects);
router.get("/id/:id", ...requireAdmin, projectController.getProjectById);
router.get("/:slug", optionalAuth, projectController.getProjectBySlug);

router.post("/", ...requireAdmin, validate(projectSchema), projectController.createProject);
router.put("/:id", ...requireAdmin, validate(projectUpdateSchema), projectController.updateProject);
router.patch("/:id/publish", ...requireAdmin, projectController.toggleProjectPublish);
router.delete("/:id", ...requireAdmin, projectController.deleteProject);

export default router;
