import { Project } from "../models/Project.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { buildPaginationMeta, getPagination } from "../utils/pagination.js";
import { slugify } from "../utils/slugify.js";
import { deleteCloudinaryAsset } from "../services/uploadService.js";

const buildUniqueSlug = async (base, excludeId = null) => {
  const root = slugify(base) || `project-${Date.now()}`;
  let candidate = root;
  let suffix = 1;
  while (true) {
    const query = excludeId ? { slug: candidate, _id: { $ne: excludeId } } : { slug: candidate };
    const existing = await Project.findOne(query).select("_id");
    if (!existing) return candidate;
    candidate = `${root}-${suffix++}`;
  }
};

export const listProjects = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 12, 50);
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
  if (req.query.featured === "true") {
    filter.featured = true;
  }
  if (req.query.search) {
    const regex = new RegExp(String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: regex }, { shortDescription: regex }, { technologies: regex }];
  }

  const [projects, total] = await Promise.all([
    Project.find(filter).sort({ featured: -1, order: 1, createdAt: -1 }).skip(skip).limit(limit),
    Project.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(200, "Projects retrieved", projects, buildPaginationMeta({ total, page, limit }))
  );
});

export const getProjectBySlug = asyncHandler(async (req, res) => {
  const filter = { slug: req.params.slug };
  if (!req.admin) filter.published = true;

  const project = await Project.findOne(filter);
  if (!project) {
    throw new ApiError(404, "Project not found.");
  }

  if (!req.admin) {
    project.views += 1;
    await project.save();
  }

  res.status(200).json(new ApiResponse(200, "Project retrieved", project));
});

export const getProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    throw new ApiError(404, "Project not found.");
  }
  res.status(200).json(new ApiResponse(200, "Project retrieved", project));
});

export const createProject = asyncHandler(async (req, res) => {
  const slug = await buildUniqueSlug(req.body.slug || req.body.title);
  const project = await Project.create({ ...req.body, slug });
  res.status(201).json(new ApiResponse(201, "Project created successfully", project));
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    throw new ApiError(404, "Project not found.");
  }

  if (
    req.body.coverImage &&
    project.coverImage?.publicId &&
    req.body.coverImage.publicId !== project.coverImage.publicId
  ) {
    await deleteCloudinaryAsset(project.coverImage.publicId, "image");
  }

  if (req.body.slug && req.body.slug !== project.slug) {
    req.body.slug = await buildUniqueSlug(req.body.slug, project._id);
  } else if (req.body.title && !req.body.slug && req.body.title !== project.title) {
    // Keep existing slug stable for SEO unless slug explicitly changed
  }

  Object.assign(project, req.body);
  await project.save();
  res.status(200).json(new ApiResponse(200, "Project updated successfully", project));
});

export const toggleProjectPublish = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    throw new ApiError(404, "Project not found.");
  }
  project.published = !project.published;
  await project.save();
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        project.published ? "Project published" : "Project unpublished",
        project
      )
    );
});

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findByIdAndDelete(req.params.id);
  if (!project) {
    throw new ApiError(404, "Project not found.");
  }

  if (project.coverImage?.publicId) {
    await deleteCloudinaryAsset(project.coverImage.publicId, "image");
  }
  for (const img of project.gallery || []) {
    if (img.publicId) {
      await deleteCloudinaryAsset(img.publicId, "image");
    }
  }

  res.status(200).json(new ApiResponse(200, "Project deleted successfully"));
});
