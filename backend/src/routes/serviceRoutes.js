import { Router } from "express";
import * as serviceController from "../controllers/serviceController.js";
import { optionalAuth, requireAdmin } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { serviceSchema, serviceUpdateSchema } from "../validators/schemas.js";

const router = Router();

router.get("/", optionalAuth, serviceController.listServices);
router.post("/", ...requireAdmin, validate(serviceSchema), serviceController.createService);
router.put("/:id", ...requireAdmin, validate(serviceUpdateSchema), serviceController.updateService);
router.delete("/:id", ...requireAdmin, serviceController.deleteService);

export default router;
