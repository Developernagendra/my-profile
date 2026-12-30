import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { cloudinary, isCloudinaryConfigured } from "../config/cloudinary.js";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import { StoredFile } from "../models/StoredFile.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_ROOT = path.resolve(__dirname, "../../uploads");

const saveBufferLocally = async (file, subfolder = "images") => {
  const safeFolder = String(subfolder || "images").replace(/[^a-zA-Z0-9_-]/g, "") || "images";
  const dir = path.join(UPLOADS_ROOT, safeFolder);
  fs.mkdirSync(dir, { recursive: true });

  const ext = path.extname(file.originalname || "").toLowerCase() || (file.mimetype?.includes("pdf") ? ".pdf" : ".png");
  const safeExt = /^\.[a-z0-9]{1,8}$/.test(ext) ? ext : ".bin";
  const fileName = `${Date.now()}_${crypto.randomBytes(6).toString("hex")}${safeExt}`;
  const fullPath = path.join(dir, fileName);

  try {
    fs.writeFileSync(fullPath, file.buffer);
  } catch {
    // ignore read-only disk environments
  }

  const key = `${safeFolder}/${fileName}`;
  // Persist durably in MongoDB so uploads survive Render redeploys & restarts
  await StoredFile.updateOne(
    { key },
    {
      $set: {
        key,
        fileName: file.originalname || fileName,
        mimeType: file.mimetype || (safeExt === ".pdf" ? "application/pdf" : "image/png"),
        size: file.size || file.buffer.length,
        data: file.buffer,
      },
    },
    { upsert: true }
  );

  return {
    url: `/uploads/${safeFolder}/${fileName}`,
    publicId: `local:${key}`,
    format: safeExt.slice(1),
    fileName: file.originalname,
    source: "mongodb",
  };
};

const deleteLocalAsset = async (publicId) => {
  if (!publicId || !publicId.startsWith("local:")) return false;
  const rel = publicId.slice("local:".length);
  await StoredFile.deleteOne({ key: rel }).catch(() => {});
  const fullPath = path.resolve(UPLOADS_ROOT, rel);
  if (!fullPath.startsWith(UPLOADS_ROOT)) return false;
  try {
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      return true;
    }
  } catch {
    // ignore cleanup failures
  }
  return true;
};

const wrapCloudinaryError = (err) => {
  const code = err?.http_code || err?.error?.http_code;
  if (code === 403) {
    return new ApiError(
      403,
      "Cloudinary rejected the upload (403: missing 'create' permission). Check your Cloudinary API key permissions or verify your Cloudinary account."
    );
  }
  return new ApiError(code || 502, err?.error?.message || err?.message || "Cloudinary upload failed.");
};

const uploadBuffer = (buffer, options) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    stream.end(buffer);
  });

export const uploadImageToCloudinary = async (file, subfolder = "images") => {
  if (!isCloudinaryConfigured()) {
    console.warn("[Upload] Cloudinary not configured; saving image locally under /uploads.");
    return saveBufferLocally(file, subfolder);
  }

  try {
    const result = await uploadBuffer(file.buffer, {
      folder: `${env.cloudinary.folder}/${subfolder}`,
      resource_type: "image",
      transformation: [{ quality: "auto", fetch_format: "auto" }],
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      format: result.format,
      source: "cloudinary",
    };
  } catch (err) {
    const code = err?.http_code || err?.error?.http_code;
    if (code === 403 || code === 401) {
      console.warn(
        "[Upload] Cloudinary returned 403 (missing 'create' permission). Saving image durably in MongoDB."
      );
      return saveBufferLocally(file, subfolder);
    }
    throw wrapCloudinaryError(err);
  }
};

export const uploadResumeToCloudinary = async (file) => {
  if (!isCloudinaryConfigured()) {
    console.warn("[Upload] Cloudinary not configured; saving resume locally under /uploads.");
    return saveBufferLocally(file, "resume");
  }

  try {
    const safeName = file.originalname.replace(/[^\w.-]/g, "_");
    const result = await uploadBuffer(file.buffer, {
      folder: `${env.cloudinary.folder}/resume`,
      resource_type: "raw",
      public_id: `${Date.now()}_${safeName}`,
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
      fileName: file.originalname,
      source: "cloudinary",
    };
  } catch (err) {
    const code = err?.http_code || err?.error?.http_code;
    if (code === 403 || code === 401) {
      console.warn(
        "[Upload] Cloudinary returned 403 for resume upload. Saving resume durably in MongoDB."
      );
      return saveBufferLocally(file, "resume");
    }
    throw wrapCloudinaryError(err);
  }
};

export const deleteCloudinaryAsset = async (publicId, resourceType = "image") => {
  if (!publicId) return false;
  if (publicId.startsWith("local:")) {
    return deleteLocalAsset(publicId);
  }
  if (!isCloudinaryConfigured()) return false;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    return true;
  } catch (err) {
    console.warn(`[Cloudinary] Failed to delete asset ${publicId}:`, err.message);
    return false;
  }
};
