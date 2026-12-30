import mongoose from "mongoose";

const mediaAssetSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    url: { type: String, required: true, trim: true },
    publicId: { type: String, default: "", trim: true },
    folder: {
      type: String,
      enum: ["profile", "projects", "blogs", "experience", "resume", "branding", "general"],
      default: "general",
    },
    resourceType: {
      type: String,
      enum: ["image", "raw", "video"],
      default: "image",
    },
    format: { type: String, default: "" },
    size: { type: Number, default: 0 },
    source: {
      type: String,
      enum: ["cloudinary", "local"],
      default: "cloudinary",
    },
  },
  { timestamps: true }
);

mediaAssetSchema.index({ folder: 1, createdAt: -1 });
mediaAssetSchema.index({ title: "text", url: "text" });

export const MediaAsset = mongoose.model("MediaAsset", mediaAssetSchema);
