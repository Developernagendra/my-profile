import { Blog } from "../models/Blog.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { buildPaginationMeta, getPagination } from "../utils/pagination.js";
import { slugify } from "../utils/slugify.js";
import { deleteCloudinaryAsset } from "../services/uploadService.js";

const buildUniqueSlug = async (base, excludeId = null) => {
  const root = slugify(base) || `post-${Date.now()}`;
  let candidate = root;
  let suffix = 1;
  while (true) {
    const query = excludeId ? { slug: candidate, _id: { $ne: excludeId } } : { slug: candidate };
    const existing = await Blog.findOne(query).select("_id");
    if (!existing) return candidate;
    candidate = `${root}-${suffix++}`;
  }
};

const estimateReadingTime = (content) => {
  const words = String(content || "").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
};

export const listBlogs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 9, 50);
  const filter = {};

  if (!req.admin || req.query.scope !== "all") {
    filter.published = true;
  } else if (req.query.published === "true") {
    filter.published = true;
  } else if (req.query.published === "false") {
    filter.published = false;
  }

  if (req.query.category && req.query.category !== "All") {
    filter.category = req.query.category;
  }
  if (req.query.tag) {
    filter.tags = req.query.tag;
  }
  if (req.query.search) {
    const regex = new RegExp(String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: regex }, { excerpt: regex }, { tags: regex }, { category: regex }];
  }

  const [blogs, total] = await Promise.all([
    Blog.find(filter)
      .select(req.query.scope === "all" ? "" : "-content")
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Blog.countDocuments(filter),
  ]);

  res
    .status(200)
    .json(new ApiResponse(200, "Blog posts retrieved", blogs, buildPaginationMeta({ total, page, limit })));
});

export const getBlogBySlug = asyncHandler(async (req, res) => {
  const filter = { slug: req.params.slug };
  if (!req.admin) filter.published = true;

  const blog = await Blog.findOne(filter);
  if (!blog) {
    throw new ApiError(404, "Blog post not found.");
  }

  if (!req.admin) {
    blog.views += 1;
    await blog.save();
  }

  res.status(200).json(new ApiResponse(200, "Blog post retrieved", blog));
});

export const createBlog = asyncHandler(async (req, res) => {
  const slug = await buildUniqueSlug(req.body.slug || req.body.title);
  const readingTime = req.body.readingTime || estimateReadingTime(req.body.content);
  const publishedAt = req.body.published ? new Date() : null;

  const blog = await Blog.create({
    ...req.body,
    slug,
    readingTime,
    publishedAt,
  });

  res.status(201).json(new ApiResponse(201, "Blog post created successfully", blog));
});

export const updateBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  if (!blog) {
    throw new ApiError(404, "Blog post not found.");
  }

  if (
    req.body.coverImage &&
    blog.coverImage?.publicId &&
    req.body.coverImage.publicId !== blog.coverImage.publicId
  ) {
    await deleteCloudinaryAsset(blog.coverImage.publicId, "image");
  }

  if (req.body.slug && req.body.slug !== blog.slug) {
    req.body.slug = await buildUniqueSlug(req.body.slug, blog._id);
  }
  if (req.body.content && !req.body.readingTime) {
    req.body.readingTime = estimateReadingTime(req.body.content);
  }
  if (req.body.published === true && !blog.publishedAt) {
    req.body.publishedAt = new Date();
  }

  Object.assign(blog, req.body);
  await blog.save();
  res.status(200).json(new ApiResponse(200, "Blog post updated successfully", blog));
});

export const toggleBlogPublish = asyncHandler(async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  if (!blog) {
    throw new ApiError(404, "Blog post not found.");
  }
  blog.published = !blog.published;
  if (blog.published && !blog.publishedAt) {
    blog.publishedAt = new Date();
  }
  await blog.save();
  res
    .status(200)
    .json(
      new ApiResponse(200, blog.published ? "Blog post published" : "Blog post unpublished", blog)
    );
});

export const deleteBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findByIdAndDelete(req.params.id);
  if (!blog) {
    throw new ApiError(404, "Blog post not found.");
  }
  if (blog.coverImage?.publicId) {
    await deleteCloudinaryAsset(blog.coverImage.publicId, "image");
  }
  res.status(200).json(new ApiResponse(200, "Blog post deleted successfully"));
});
