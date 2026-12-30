import { MediaAsset } from "../models/MediaAsset.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { deleteCloudinaryAsset, uploadImageToCloudinary } from "../services/uploadService.js";
import { logAudit } from "../services/auditService.js";

const seedDefaultLocalAssets = async () => {
  const defaults = [
    { title: "Profile Photo — Nagendra", url: "/images/profile-nagendra.jpg", folder: "profile", format: "jpg", source: "local" },
    { title: "Project Banner — DukaanOS", url: "/images/project-dukaanos.jpg", folder: "projects", format: "jpg", source: "local" },
    { title: "Project Banner — ShaadiSaathi", url: "/images/project-shaadisaathi.jpg", folder: "projects", format: "jpg", source: "local" },
    { title: "Project Banner — TeacherOS", url: "/images/project-teacheros.jpg", folder: "projects", format: "jpg", source: "local" },
    { title: "Project Banner — Developer Portfolio", url: "/images/project-portfolio.jpg", folder: "projects", format: "jpg", source: "local" },
  ];
  for (const item of defaults) {
    await MediaAsset.updateOne({ url: item.url }, { $setOnInsert: item }, { upsert: true });
  }
};

export const listMedia = asyncHandler(async (req, res) => {
  if ((await MediaAsset.countDocuments()) === 0) {
    await seedDefaultLocalAssets();
  }

  const filter = {};
  if (req.query.folder && req.query.folder !== "all") {
    filter.folder = req.query.folder;
  }
  if (req.query.search) {
    const regex = new RegExp(String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: regex }, { url: regex }];
  }

  const assets = await MediaAsset.find(filter).sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(200, "Media assets retrieved", assets));
});

export const uploadMedia = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Please select an image file to upload.");
  }
  const folder = String(req.body.folder || "general").replace(/[^a-zA-Z0-9_-]/g, "");
  const title = String(req.body.title || req.file.originalname).slice(0, 140);

  const uploaded = await uploadImageToCloudinary(req.file, folder);
  const asset = await MediaAsset.create({
    title,
    url: uploaded.url,
    publicId: uploaded.publicId,
    folder: ["profile", "projects", "blogs", "experience", "resume", "branding", "general"].includes(folder)
      ? folder
      : "general",
    resourceType: "image",
    format: uploaded.format || "",
    size: req.file.size || 0,
    source: uploaded.source || "cloudinary",
  });

  await logAudit(req, {
    action: "upload",
    entity: "MediaAsset",
    entityId: asset._id,
    summary: `Uploaded media "${asset.title}" to ${asset.folder}`,
  });

  res.status(201).json(new ApiResponse(201, "Media uploaded successfully", asset));
});

export const deleteMedia = asyncHandler(async (req, res) => {
  const asset = await MediaAsset.findByIdAndDelete(req.params.id);
  if (!asset) {
    throw new ApiError(404, "Media asset not found.");
  }
  if (asset.source === "cloudinary" && asset.publicId) {
    await deleteCloudinaryAsset(asset.publicId, asset.resourceType || "image");
  }

  await logAudit(req, {
    action: "delete",
    entity: "MediaAsset",
    entityId: asset._id,
    summary: `Deleted media "${asset.title}"`,
  });

  res.status(200).json(new ApiResponse(200, "Media asset deleted"));
});
