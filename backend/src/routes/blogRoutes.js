import { Router } from "express";
import * as blogController from "../controllers/blogController.js";
import { optionalAuth, requireAdmin } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { blogSchema, blogUpdateSchema } from "../validators/schemas.js";

const router = Router();

router.get("/", optionalAuth, blogController.listBlogs);
router.get("/:slug", optionalAuth, blogController.getBlogBySlug);
router.post("/", ...requireAdmin, validate(blogSchema), blogController.createBlog);
router.put("/:id", ...requireAdmin, validate(blogUpdateSchema), blogController.updateBlog);
router.patch("/:id/publish", ...requireAdmin, blogController.toggleBlogPublish);
router.delete("/:id", ...requireAdmin, blogController.deleteBlog);

export default router;
