import { Router } from "express";
import authRoutes from "./authRoutes.js";
import projectRoutes from "./projectRoutes.js";
import skillRoutes from "./skillRoutes.js";
import experienceRoutes from "./experienceRoutes.js";
import educationRoutes from "./educationRoutes.js";
import serviceRoutes from "./serviceRoutes.js";
import blogRoutes from "./blogRoutes.js";
import contactRoutes from "./contactRoutes.js";
import subscriberRoutes from "./subscriberRoutes.js";
import settingsRoutes from "./settingsRoutes.js";
import analyticsRoutes from "./analyticsRoutes.js";
import uploadRoutes from "./uploadRoutes.js";
import mediaRoutes from "./mediaRoutes.js";
import auditRoutes from "./auditRoutes.js";
import resumeRoutes from "./resumeRoutes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/projects", projectRoutes);
router.use("/skills", skillRoutes);
router.use("/experience", experienceRoutes);
router.use("/education", educationRoutes);
router.use("/services", serviceRoutes);
router.use("/blogs", blogRoutes);
router.use("/contact", contactRoutes);
router.use("/subscribers", subscriberRoutes);
router.use("/settings", settingsRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/uploads", uploadRoutes);
router.use("/media", mediaRoutes);
router.use("/audit", auditRoutes);
router.use("/resume", resumeRoutes);

export default router;
