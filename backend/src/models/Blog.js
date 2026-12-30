import mongoose from "mongoose";

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    excerpt: {
      type: String,
      required: true,
      trim: true,
      maxlength: 350,
    },
    content: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      trim: true,
      default: "Engineering",
    },
    tags: {
      type: [String],
      default: [],
    },
    coverImage: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    author: {
      type: String,
      default: "Nagendra Kumar Sharma",
    },
    readingTime: {
      type: Number,
      default: 4,
    },
    published: {
      type: Boolean,
      default: false,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    views: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

blogSchema.index({ published: 1, publishedAt: -1, createdAt: -1 });
blogSchema.index({ title: "text", excerpt: "text", tags: "text", category: "text" });

export const Blog = mongoose.model("Blog", blogSchema);
