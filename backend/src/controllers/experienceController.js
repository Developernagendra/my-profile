import { Experience } from "../models/Experience.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listExperience = asyncHandler(async (req, res) => {
  const filter = !req.admin || req.query.scope !== "all" ? { published: true } : {};
  const items = await Experience.find(filter).sort({ order: 1, createdAt: -1 });
  res.status(200).json(new ApiResponse(200, "Experience retrieved", items));
});

export const createExperience = asyncHandler(async (req, res) => {
  const item = await Experience.create(req.body);
  res.status(201).json(new ApiResponse(201, "Experience added successfully", item));
});

export const updateExperience = asyncHandler(async (req, res) => {
  const item = await Experience.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!item) {
    throw new ApiError(404, "Experience entry not found.");
  }
  res.status(200).json(new ApiResponse(200, "Experience updated successfully", item));
});

export const deleteExperience = asyncHandler(async (req, res) => {
  const item = await Experience.findByIdAndDelete(req.params.id);
  if (!item) {
    throw new ApiError(404, "Experience entry not found.");
  }
  res.status(200).json(new ApiResponse(200, "Experience deleted successfully"));
});
