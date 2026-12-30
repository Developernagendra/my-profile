import { Router } from "express";
import * as uploadController from "../controllers/uploadController.js";
import { requireAdmin } from "../middlewares/auth.js";
import { uploadImage, uploadResume } from "../middlewares/upload.js";

const router = Router();

router.get("/status", ...requireAdmin, uploadController.getUploadStatus);
router.post("/image", ...requireAdmin, uploadImage.single("file"), uploadController.uploadImageAsset);
router.post("/resume", ...requireAdmin, uploadResume.single("file"), uploadController.uploadResumeAsset);
router.delete("/", ...requireAdmin, uploadController.deleteAsset);

export default router;
