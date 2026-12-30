import { Subscriber } from "../models/Subscriber.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const subscribe = asyncHandler(async (req, res) => {
  const { email, source } = req.body;
  const existing = await Subscriber.findOne({ email: email.toLowerCase() });
  if (existing) {
    if (!existing.active) {
      existing.active = true;
      await existing.save();
      return res.status(200).json(new ApiResponse(200, "You have been re-subscribed successfully."));
    }
    return res.status(200).json(new ApiResponse(200, "You are already subscribed."));
  }

  await Subscriber.create({ email: email.toLowerCase(), source });
  res.status(201).json(new ApiResponse(201, "Subscribed successfully!"));
});

export const listSubscribers = asyncHandler(async (_req, res) => {
  const subscribers = await Subscriber.find().sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(200, "Subscribers retrieved", subscribers));
});

export const deleteSubscriber = asyncHandler(async (req, res) => {
  const sub = await Subscriber.findByIdAndDelete(req.params.id);
  if (!sub) throw new ApiError(404, "Subscriber not found.");
  res.status(200).json(new ApiResponse(200, "Subscriber removed"));
});
