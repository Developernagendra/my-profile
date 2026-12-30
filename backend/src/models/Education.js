import mongoose from "mongoose";

const educationSchema = new mongoose.Schema(
  {
    degree: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    institution: {
      type: String,
      trim: true,
      default: "",
    },
    fieldOfStudy: {
      type: String,
      trim: true,
      default: "Computer Science",
    },
    location: {
      type: String,
      trim: true,
      default: "",
    },
    startYear: {
      type: String,
      trim: true,
      default: "",
    },
    endYear: {
      type: String,
      trim: true,
      default: "",
    },
    grade: {
      type: String,
      trim: true,
      default: "",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    coursework: {
      type: [String],
      default: [],
    },
    order: {
      type: Number,
      default: 0,
    },
    published: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

educationSchema.index({ published: 1, order: 1 });

export const Education = mongoose.model("Education", educationSchema);
