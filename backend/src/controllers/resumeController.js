import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Resume } from "../models/Resume.js";
import { SiteSettings } from "../models/SiteSettings.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  deleteCloudinaryAsset,
  uploadResumeToCloudinary,
} from "../services/uploadService.js";
import { logAudit } from "../services/auditService.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_ROOT = path.resolve(__dirname, "../../uploads");

const sanitizeDownloadName = (name = "Resume.pdf") => {
  const cleaned = String(name)
    .replace(/[^\w.\- ]+/g, "_")
    .trim();
  if (!cleaned) return "Resume.pdf";
  return cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned}.pdf`;
};

const isPdfBuffer = (buffer) => {
  if (!buffer || buffer.length < 5) return false;
  return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
};

const syncSettingsResume = async (resumeDoc) => {
  const settings = await SiteSettings.findOne({ key: "global" });
  if (!settings) return;
  if (resumeDoc && resumeDoc.isPublished) {
    settings.profile = {
      ...(settings.profile?.toObject ? settings.profile.toObject() : settings.profile || {}),
      resume: {
        url: resumeDoc.url,
        publicId: resumeDoc.publicId,
        fileName: resumeDoc.fileName,
        updatedAt: resumeDoc.updatedAt || new Date(),
      },
    };
  } else {
    settings.profile = {
      ...(settings.profile?.toObject ? settings.profile.toObject() : settings.profile || {}),
      resume: {
        url: "",
        publicId: "",
        fileName: "",
        updatedAt: null,
      },
    };
  }
  await settings.save();
};

const serializeResume = (doc) => {
  if (!doc) return null;
  const obj = doc.toObject ? doc.toObject() : doc;
  return {
    _id: obj._id,
    title: obj.title,
    fileName: obj.fileName,
    url: obj.url,
    publicId: obj.publicId,
    mimeType: obj.mimeType,
    fileSize: obj.fileSize,
    storageSource: obj.storageSource,
    isPublished: obj.isPublished,
    publishedAt: obj.publishedAt,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
};

const streamResumeResponse = async (res, resume, disposition = "inline") => {
  const safeName = sanitizeDownloadName(resume.fileName);

  if (resume.publicId?.startsWith("local:")) {
    const rel = resume.publicId.slice("local:".length);
    const fullPath = path.resolve(UPLOADS_ROOT, rel);
    if (!fullPath.startsWith(UPLOADS_ROOT) || !fs.existsSync(fullPath)) {
      throw new ApiError(
        404,
        "Resume PDF file is not available in production storage. Please re-upload your resume PDF via Admin Dashboard → Resume after configuring Cloudinary upload permissions."
      );
    }
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `${disposition}; filename="${safeName}"`);
    res.setHeader("Cache-Control", "no-store");
    const stream = fs.createReadStream(fullPath);
    stream.on("error", () => {
      if (!res.headersSent) {
        res.status(500).json({ success: false, message: "Failed to read resume file." });
      }
    });
    stream.pipe(res);
    return;
  }

  // Remote URL (Cloudinary)
  try {
    const upstream = await fetch(resume.url);
    if (!upstream.ok) {
      throw new Error(`Upstream status ${upstream.status}`);
    }
    const arrayBuffer = await upstream.arrayBuffer();
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `${disposition}; filename="${safeName}"`);
    res.setHeader("Cache-Control", "no-store");
    res.send(Buffer.from(arrayBuffer));
  } catch {
    res.redirect(resume.url);
  }
};

// Public: Get metadata for the single published resume
export const getPublicResume = asyncHandler(async (_req, res) => {
  const resume = await Resume.findOne({ isPublished: true }).sort({ publishedAt: -1, updatedAt: -1 });
  res.status(200).json(
    new ApiResponse(
      200,
      resume ? "Published resume retrieved" : "No resume is currently published",
      serializeResume(resume)
    )
  );
});

// Public: View published resume PDF inline (for PdfViewer / browser preview)
export const viewPublicResume = asyncHandler(async (_req, res) => {
  const resume = await Resume.findOne({ isPublished: true }).sort({ publishedAt: -1, updatedAt: -1 });
  if (!resume) {
    throw new ApiError(404, "No published resume is currently available.");
  }
  await streamResumeResponse(res, resume, "inline");
});

// Public: Download published resume PDF as attachment
export const downloadPublicResume = asyncHandler(async (_req, res) => {
  const resume = await Resume.findOne({ isPublished: true }).sort({ publishedAt: -1, updatedAt: -1 });
  if (!resume) {
    throw new ApiError(404, "No published resume is currently available.");
  }
  await streamResumeResponse(res, resume, "attachment");
});

// Admin: List all uploaded resumes (published + drafts)
export const listAdminResumes = asyncHandler(async (_req, res) => {
  const resumes = await Resume.find().sort({ isPublished: -1, updatedAt: -1 });
  res
    .status(200)
    .json(new ApiResponse(200, "Resumes retrieved", resumes.map(serializeResume)));
});

// Admin: Preview any resume (including unpublished draft)
export const viewAdminResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findById(req.params.id);
  if (!resume) {
    throw new ApiError(404, "Resume not found.");
  }
  await streamResumeResponse(res, resume, "inline");
});

// Admin: Upload a new resume PDF
export const uploadResumeFile = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Please attach a PDF resume file.");
  }
  if (!isPdfBuffer(req.file.buffer)) {
    throw new ApiError(400, "Invalid PDF file. The uploaded file does not appear to be a real PDF.");
  }

  const uploaded = await uploadResumeToCloudinary(req.file);
  const publishNow = String(req.body?.publish || "").toLowerCase() === "true";
  const title = String(req.body?.title || "Resume").trim() || "Resume";

  if (publishNow) {
    await Resume.updateMany({ isPublished: true }, { $set: { isPublished: false } });
  }

  const resume = await Resume.create({
    title,
    fileName: req.file.originalname,
    url: uploaded.url,
    publicId: uploaded.publicId,
    mimeType: "application/pdf",
    fileSize: req.file.size,
    storageSource: uploaded.source === "local" ? "local" : "cloudinary",
    isPublished: publishNow,
    publishedAt: publishNow ? new Date() : null,
    uploadedBy: req.admin?._id || null,
  });

  if (publishNow) {
    await syncSettingsResume(resume);
  }

  await logAudit(req, {
    action: publishNow ? "publish" : "upload",
    entity: "Resume",
    entityId: resume._id,
    summary: `Uploaded resume "${resume.fileName}"${publishNow ? " and published it" : " as draft"}`,
  });

  res
    .status(201)
    .json(
      new ApiResponse(
        201,
        publishNow ? "Resume uploaded and published successfully" : "Resume uploaded as draft. Preview it before publishing.",
        serializeResume(resume)
      )
    );
});

// Admin: Replace an existing resume's PDF file (keeps record & updates file/metadata)
export const replaceResumeFile = asyncHandler(async (req, res) => {
  const resume = await Resume.findById(req.params.id);
  if (!resume) {
    throw new ApiError(404, "Resume not found.");
  }
  if (!req.file) {
    throw new ApiError(400, "Please attach a replacement PDF file.");
  }
  if (!isPdfBuffer(req.file.buffer)) {
    throw new ApiError(400, "Invalid PDF file. The uploaded file does not appear to be a real PDF.");
  }

  const oldPublicId = resume.publicId;
  const uploaded = await uploadResumeToCloudinary(req.file);

  resume.fileName = req.file.originalname;
  resume.url = uploaded.url;
  resume.publicId = uploaded.publicId;
  resume.fileSize = req.file.size;
  resume.mimeType = "application/pdf";
  resume.storageSource = uploaded.source === "local" ? "local" : "cloudinary";
  if (req.body?.title) {
    resume.title = String(req.body.title).trim() || resume.title;
  }
  if (resume.isPublished) {
    resume.publishedAt = new Date();
  }
  await resume.save();

  // Safely delete old file after DB update succeeds
  if (oldPublicId && oldPublicId !== uploaded.publicId) {
    await deleteCloudinaryAsset(oldPublicId, "raw");
  }

  if (resume.isPublished) {
    await syncSettingsResume(resume);
  }

  await logAudit(req, {
    action: "update",
    entity: "Resume",
    entityId: resume._id,
    summary: `Replaced resume with "${resume.fileName}"`,
  });

  res
    .status(200)
    .json(new ApiResponse(200, "Resume replaced successfully", serializeResume(resume)));
});

// Admin: Publish or unpublish a resume (enforces single active published resume)
export const togglePublishResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findById(req.params.id);
  if (!resume) {
    throw new ApiError(404, "Resume not found.");
  }

  const shouldPublish = Boolean(req.body?.isPublished);

  if (shouldPublish) {
    await Resume.updateMany(
      { _id: { $ne: resume._id }, isPublished: true },
      { $set: { isPublished: false } }
    );
    resume.isPublished = true;
    resume.publishedAt = new Date();
    await resume.save();
    await syncSettingsResume(resume);
  } else {
    resume.isPublished = false;
    await resume.save();
    const stillPublished = await Resume.findOne({ isPublished: true }).sort({
      publishedAt: -1,
      updatedAt: -1,
    });
    await syncSettingsResume(stillPublished);
  }

  await logAudit(req, {
    action: shouldPublish ? "publish" : "unpublish",
    entity: "Resume",
    entityId: resume._id,
    summary: `${shouldPublish ? "Published" : "Unpublished"} resume "${resume.fileName}"`,
  });

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        shouldPublish ? "Resume published and is now live" : "Resume unpublished",
        serializeResume(resume)
      )
    );
});

// Admin: Delete a resume and its stored file
export const deleteResumeFile = asyncHandler(async (req, res) => {
  const resume = await Resume.findById(req.params.id);
  if (!resume) {
    throw new ApiError(404, "Resume not found.");
  }

  const wasPublished = resume.isPublished;
  const oldPublicId = resume.publicId;
  const oldFileName = resume.fileName;

  await resume.deleteOne();
  await deleteCloudinaryAsset(oldPublicId, "raw");

  if (wasPublished) {
    const remaining = await Resume.findOne({ isPublished: true }).sort({
      publishedAt: -1,
      updatedAt: -1,
    });
    await syncSettingsResume(remaining);
  }

  await logAudit(req, {
    action: "delete",
    entity: "Resume",
    entityId: req.params.id,
    summary: `Deleted resume "${oldFileName}"`,
  });

  res.status(200).json(new ApiResponse(200, "Resume deleted successfully", { _id: req.params.id }));
});
