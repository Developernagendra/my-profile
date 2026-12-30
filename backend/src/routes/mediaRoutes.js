import { Router } from "express";
import * as mediaController from "../controllers/mediaController.js";
import { requireAdmin } from "../middlewares/auth.js";
import { uploadImage } from "../middlewares/upload.js";

const router = Router();

router.get("/", ...requireAdmin, mediaController.listMedia);
router.post("/", ...requireAdmin, uploadImage.single("file"), mediaController.uploadMedia);
router.delete("/:id", ...requireAdmin, mediaController.deleteMedia);

export default router;
