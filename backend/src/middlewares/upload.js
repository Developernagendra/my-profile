import multer from "multer";
import { ApiError } from "../utils/ApiError.js";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
const ALLOWED_RESUME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const storage = multer.memoryStorage();

export const uploadImage = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
      return cb(new ApiError(400, "Only JPG, PNG, WEBP, and GIF images are allowed."));
    }
    cb(null, true);
  },
});

export const uploadResume = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_RESUME_TYPES.includes(file.mimetype)) {
      return cb(new ApiError(400, "Only PDF, DOC, and DOCX files are allowed for resumes."));
    }
    cb(null, true);
  },
});

export const uploadResumePdf = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (_req, file, cb) => {
    const isPdfMime = file.mimetype === "application/pdf";
    const isPdfExt = String(file.originalname || "").toLowerCase().endsWith(".pdf");
    if (!isPdfMime || !isPdfExt) {
      return cb(new ApiError(400, "Only valid PDF (.pdf) files are allowed for resumes."));
    }
    cb(null, true);
  },
});
