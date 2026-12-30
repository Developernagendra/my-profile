import { Skill } from "../models/Skill.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listSkills = asyncHandler(async (req, res) => {
  const filter = {};
  if (!req.admin || req.query.scope !== "all") {
    filter.published = true;
  }
  if (req.query.category && req.query.category !== "All") {
    filter.category = req.query.category;
  }

  const skills = await Skill.find(filter).sort({ category: 1, order: 1, name: 1 });
  res.status(200).json(new ApiResponse(200, "Skills retrieved", skills));
});

export const createSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.create(req.body);
  res.status(201).json(new ApiResponse(201, "Skill created successfully", skill));
});

export const updateSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!skill) {
    throw new ApiError(404, "Skill not found.");
  }
  res.status(200).json(new ApiResponse(200, "Skill updated successfully", skill));
});

export const deleteSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.findByIdAndDelete(req.params.id);
  if (!skill) {
    throw new ApiError(404, "Skill not found.");
  }
  res.status(200).json(new ApiResponse(200, "Skill deleted successfully"));
});
