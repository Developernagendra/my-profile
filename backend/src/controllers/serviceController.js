import { Service } from "../models/Service.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listServices = asyncHandler(async (req, res) => {
  const filter = !req.admin || req.query.scope !== "all" ? { published: true } : {};
  const items = await Service.find(filter).sort({ order: 1, createdAt: -1 });
  res.status(200).json(new ApiResponse(200, "Services retrieved", items));
});

export const createService = asyncHandler(async (req, res) => {
  const item = await Service.create(req.body);
  res.status(201).json(new ApiResponse(201, "Service created successfully", item));
});

export const updateService = asyncHandler(async (req, res) => {
  const item = await Service.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!item) {
    throw new ApiError(404, "Service not found.");
  }
  res.status(200).json(new ApiResponse(200, "Service updated successfully", item));
});

export const deleteService = asyncHandler(async (req, res) => {
  const item = await Service.findByIdAndDelete(req.params.id);
  if (!item) {
    throw new ApiError(404, "Service not found.");
  }
  res.status(200).json(new ApiResponse(200, "Service deleted successfully"));
});
