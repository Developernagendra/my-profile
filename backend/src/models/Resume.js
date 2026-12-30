import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      default: "Resume",
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    url: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      required: true,
    },
    mimeType: {
      type: String,
      default: "application/pdf",
    },
    fileSize: {
      type: Number,
      required: true,
      min: 0,
    },
    storageSource: {
      type: String,
      enum: ["cloudinary", "mongodb", "local"],
      default: "cloudinary",
    },
    fileData: {
      type: Buffer,
      default: null,
      select: false,
    },
    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
  },
  { timestamps: true }
);

resumeSchema.index({ isPublished: 1, updatedAt: -1 });

export const Resume = mongoose.model("Resume", resumeSchema);
