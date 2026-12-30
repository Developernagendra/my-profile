import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  deleteCloudinaryAsset,
  uploadImageToCloudinary,
  uploadResumeToCloudinary,
} from "../services/uploadService.js";
import { isCloudinaryConfigured } from "../config/cloudinary.js";

export const uploadImageAsset = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Please attach an image file.");
  }
  const folder = String(req.body.folder || "images").replace(/[^a-zA-Z0-9_-]/g, "");
  const asset = await uploadImageToCloudinary(req.file, folder || "images");
  res.status(201).json(new ApiResponse(201, "Image uploaded successfully", asset));
});

export const uploadResumeAsset = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Please attach a resume file (PDF/DOC/DOCX).");
  }
  const asset = await uploadResumeToCloudinary(req.file);
  res.status(201).json(new ApiResponse(201, "Resume uploaded successfully", asset));
});

export const deleteAsset = asyncHandler(async (req, res) => {
  const { publicId, resourceType = "image" } = req.body;
  if (!publicId) {
    throw new ApiError(400, "publicId is required.");
  }
  const deleted = await deleteCloudinaryAsset(publicId, resourceType);
  res.status(200).json(new ApiResponse(200, deleted ? "Asset deleted" : "Asset deletion skipped", { deleted }));
});

export const getUploadStatus = asyncHandler(async (_req, res) => {
  res
    .status(200)
    .json(new ApiResponse(200, "Upload configuration status", { configured: isCloudinaryConfigured() }));
});
