import mongoose from "mongoose";

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    category: {
      type: String,
      enum: ["Frontend", "Backend", "Database", "Languages", "Tools & APIs", "Other"],
      required: true,
      default: "Other",
    },
    proficiency: {
      type: Number,
      min: 0,
      max: 100,
      default: 75,
    },
    icon: {
      type: String,
      trim: true,
      default: "",
    },
    description: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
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

skillSchema.index({ category: 1, order: 1 });

export const Skill = mongoose.model("Skill", skillSchema);
