import { Router } from "express";
import * as resumeController from "../controllers/resumeController.js";
import { requireAdmin } from "../middlewares/auth.js";
import { uploadResumePdf } from "../middlewares/upload.js";

const router = Router();

// Public routes
router.get("/", resumeController.getPublicResume);
router.get("/view", resumeController.viewPublicResume);
router.get("/download", resumeController.downloadPublicResume);

// Admin-only routes
router.get("/admin", ...requireAdmin, resumeController.listAdminResumes);
router.get("/admin/:id/file", ...requireAdmin, resumeController.viewAdminResume);
router.post(
  "/admin/upload",
  ...requireAdmin,
  uploadResumePdf.single("file"),
  resumeController.uploadResumeFile
);
router.put(
  "/admin/:id",
  ...requireAdmin,
  uploadResumePdf.single("file"),
  resumeController.replaceResumeFile
);
router.patch("/admin/:id/publish", ...requireAdmin, resumeController.togglePublishResume);
router.delete("/admin/:id", ...requireAdmin, resumeController.deleteResumeFile);

export default router;
