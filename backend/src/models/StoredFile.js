import mongoose from "mongoose";

const storedFileSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
      default: "application/octet-stream",
    },
    size: {
      type: Number,
      required: true,
      min: 0,
    },
    data: {
      type: Buffer,
      required: true,
      select: false,
    },
  },
  { timestamps: true }
);

export const StoredFile = mongoose.model("StoredFile", storedFileSchema);
