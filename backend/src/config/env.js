import dotenv from "dotenv";
dotenv.config();

const parseOrigins = (value) => {
  if (!value) return ["http://localhost:5173"];
  return value
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);
};

const normalizedNodeEnv = String(process.env.NODE_ENV || "development").trim().toLowerCase();
const isProd = normalizedNodeEnv === "production";

export const env = {
  nodeEnv: normalizedNodeEnv,
  isProd,
  port: Number(process.env.PORT) || 5050,
  mongodbUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/nagendra_portfolio",
  clientUrls: parseOrigins(process.env.CLIENT_URL),
  siteUrl: process.env.SITE_URL || "http://localhost:5173",
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessExpires: process.env.JWT_ACCESS_EXPIRES || "7d",
    refreshExpires: process.env.JWT_REFRESH_EXPIRES || "30d",
  },
  cookie: {
    secure: process.env.COOKIE_SECURE === "true" || isProd,
    sameSite: process.env.COOKIE_SAME_SITE || (isProd ? "none" : "lax"),
  },
  adminSeed: {
    name: process.env.ADMIN_NAME || "Nagendra Kumar Sharma",
    email: process.env.ADMIN_EMAIL || "admin@nagendrasharma.dev",
    password: process.env.ADMIN_PASSWORD || "",
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || "",
    folder: process.env.CLOUDINARY_FOLDER || "nagendra-portfolio",
  },
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    receiverEmail: process.env.CONTACT_RECEIVER_EMAIL || process.env.ADMIN_EMAIL || "",
  },
};

export const validateEnv = () => {
  const missing = [];
  if (!env.mongodbUri) missing.push("MONGODB_URI");
  if (!env.jwt.accessSecret) missing.push("JWT_ACCESS_SECRET");
  if (!env.jwt.refreshSecret) missing.push("JWT_REFRESH_SECRET");
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }
};
