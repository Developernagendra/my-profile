import mongoose from "mongoose";

const analyticsSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["pageview", "project_view", "blog_view", "resume_view", "contact_submit"],
      default: "pageview",
    },
    path: {
      type: String,
      required: true,
      trim: true,
    },
    referrer: {
      type: String,
      default: "",
    },
    device: {
      type: String,
      enum: ["desktop", "tablet", "mobile", "unknown"],
      default: "unknown",
    },
    visitorHash: {
      type: String,
      default: "",
    },
    dateKey: {
      type: String,
      required: true, // YYYY-MM-DD
    },
  },
  { timestamps: true }
);

analyticsSchema.index({ dateKey: -1, type: 1 });
analyticsSchema.index({ path: 1, dateKey: -1 });
analyticsSchema.index({ visitorHash: 1, dateKey: -1 });

export const Analytics = mongoose.model("Analytics", analyticsSchema);
