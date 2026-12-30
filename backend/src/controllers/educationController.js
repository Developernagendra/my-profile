import { Education } from "../models/Education.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listEducation = asyncHandler(async (req, res) => {
  const filter = !req.admin || req.query.scope !== "all" ? { published: true } : {};
  const items = await Education.find(filter).sort({ order: 1, createdAt: -1 });
  res.status(200).json(new ApiResponse(200, "Education retrieved", items));
});

export const createEducation = asyncHandler(async (req, res) => {
  const item = await Education.create(req.body);
  res.status(201).json(new ApiResponse(201, "Education added successfully", item));
});

export const updateEducation = asyncHandler(async (req, res) => {
  const item = await Education.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!item) {
    throw new ApiError(404, "Education entry not found.");
  }
  res.status(200).json(new ApiResponse(200, "Education updated successfully", item));
});

export const deleteEducation = asyncHandler(async (req, res) => {
  const item = await Education.findByIdAndDelete(req.params.id);
  if (!item) {
    throw new ApiError(404, "Education entry not found.");
  }
  res.status(200).json(new ApiResponse(200, "Education deleted successfully"));
});
