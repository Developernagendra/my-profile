import { Router } from "express";
import * as auditController from "../controllers/auditController.js";
import { requireAdmin } from "../middlewares/auth.js";

const router = Router();

router.get("/", ...requireAdmin, auditController.listAuditLogs);

export default router;
