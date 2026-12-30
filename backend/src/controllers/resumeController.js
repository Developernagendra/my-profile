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

const storeResumeFile = async (file) => {
  try {
    const uploaded = await uploadResumeToCloudinary(file);
    if (uploaded.source === "cloudinary") {
      return {
        url: uploaded.url,
        publicId: uploaded.publicId,
        storageSource: "cloudinary",
        fileData: null,
      };
    }
    // In dev fallback, still persist in MongoDB so deployed servers always have the binary
    return {
      url: "/api/v1/resume/view",
      publicId: `mongodb:${Date.now()}_${sanitizeDownloadName(file.originalname)}`,
      storageSource: "mongodb",
      fileData: file.buffer,
    };
  } catch (err) {
    // If Cloudinary rejects (e.g. 403 missing 'create' permission), store PDF durably in MongoDB
    const code = err?.statusCode || err?.http_code || err?.error?.http_code;
    if (code === 403 || code === 401 || code === 502) {
      console.warn(
        `[Resume] Cloud upload rejected (${code}). Storing PDF securely in MongoDB Atlas.`
      );
      return {
        url: "/api/v1/resume/view",
        publicId: `mongodb:${Date.now()}_${sanitizeDownloadName(file.originalname)}`,
        storageSource: "mongodb",
        fileData: file.buffer,
      };
    }
    throw err;
  }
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

  // 1. MongoDB-stored PDF binary (works permanently on Render & across redeploys)
  if (resume.storageSource === "mongodb" || resume.publicId?.startsWith("mongodb:")) {
    if (!resume.fileData || resume.fileData.length === 0) {
      throw new ApiError(404, "Resume PDF data is missing from MongoDB. Please re-upload your resume.");
    }
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `${disposition}; filename="${safeName}"`);
    res.setHeader("Content-Length", String(resume.fileData.length));
    res.setHeader("Cache-Control", "no-store");
    res.send(resume.fileData);
    return;
  }

  // 2. Local filesystem fallback (dev only)
  if (resume.publicId?.startsWith("local:")) {
    const rel = resume.publicId.slice("local:".length);
    const fullPath = path.resolve(UPLOADS_ROOT, rel);
    if (!fullPath.startsWith(UPLOADS_ROOT) || !fs.existsSync(fullPath)) {
      throw new ApiError(
        404,
        "Resume PDF file is not available on this server. Please re-upload your resume PDF via Admin Dashboard → Resume."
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

  // 3. Remote URL (Cloudinary)
  try {
    const upstream = await fetch(resume.url);
    if (!upstream.ok) {
      throw new Error(`Upstream status ${upstream.status}`);
    }
    const arrayBuffer = await upstream.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `${disposition}; filename="${safeName}"`);
    res.setHeader("Content-Length", String(buffer.length));
    res.setHeader("Cache-Control", "no-store");
    res.send(buffer);
  } catch {
    throw new ApiError(502, "Failed to fetch resume PDF from cloud storage.");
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
  const resume = await Resume.findOne({ isPublished: true })
    .sort({ publishedAt: -1, updatedAt: -1 })
    .select("+fileData");
  if (!resume) {
    throw new ApiError(404, "No published resume is currently available.");
  }
  await streamResumeResponse(res, resume, "inline");
});

// Public: Download published resume PDF as attachment
export const downloadPublicResume = asyncHandler(async (_req, res) => {
  const resume = await Resume.findOne({ isPublished: true })
    .sort({ publishedAt: -1, updatedAt: -1 })
    .select("+fileData");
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
  const resume = await Resume.findById(req.params.id).select("+fileData");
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

  const stored = await storeResumeFile(req.file);
  const publishNow = String(req.body?.publish || "").toLowerCase() === "true";
  const title = String(req.body?.title || "Resume").trim() || "Resume";

  if (publishNow) {
    await Resume.updateMany({ isPublished: true }, { $set: { isPublished: false } });
  }

  const resume = await Resume.create({
    title,
    fileName: req.file.originalname,
    url: stored.url,
    publicId: stored.publicId,
    mimeType: "application/pdf",
    fileSize: req.file.size,
    storageSource: stored.storageSource,
    fileData: stored.fileData,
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
    summary: `Uploaded resume "${resume.fileName}" (${stored.storageSource})${publishNow ? " and published it" : " as draft"}`,
  });

  res
    .status(201)
    .json(
      new ApiResponse(
        201,
        publishNow
          ? "Resume uploaded and published successfully"
          : "Resume uploaded as draft. Preview it before publishing.",
        serializeResume(resume)
      )
    );
});

// Admin: Replace an existing resume's PDF file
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
  const oldSource = resume.storageSource;
  const stored = await storeResumeFile(req.file);

  resume.fileName = req.file.originalname;
  resume.url = stored.url;
  resume.publicId = stored.publicId;
  resume.fileSize = req.file.size;
  resume.mimeType = "application/pdf";
  resume.storageSource = stored.storageSource;
  resume.fileData = stored.fileData;
  if (req.body?.title) {
    resume.title = String(req.body.title).trim() || resume.title;
  }
  if (resume.isPublished) {
    resume.publishedAt = new Date();
  }
  await resume.save();

  if (oldSource === "cloudinary" && oldPublicId && oldPublicId !== stored.publicId) {
    await deleteCloudinaryAsset(oldPublicId, "raw");
  } else if (oldPublicId?.startsWith("local:") && oldPublicId !== stored.publicId) {
    await deleteCloudinaryAsset(oldPublicId, "raw");
  }

  if (resume.isPublished) {
    await syncSettingsResume(resume);
  }

  await logAudit(req, {
    action: "update",
    entity: "Resume",
    entityId: resume._id,
    summary: `Replaced resume with "${resume.fileName}" (${stored.storageSource})`,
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
  const oldSource = resume.storageSource;
  const oldFileName = resume.fileName;

  await resume.deleteOne();
  if (oldSource !== "mongodb" && !oldPublicId?.startsWith("mongodb:")) {
    await deleteCloudinaryAsset(oldPublicId, "raw");
  }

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
