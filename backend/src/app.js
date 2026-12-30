import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { getDBStatus } from "./config/db.js";
import apiRoutes from "./routes/index.js";
import { getSitemap } from "./controllers/seoController.js";
import { StoredFile } from "./models/StoredFile.js";
import { apiLimiter } from "./middlewares/rateLimiter.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.set("trust proxy", 1);

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// Strict CORS configuration (allows configured CLIENT_URLs + this project's Vercel preview deployments)
const PROJECT_VERCEL_PREVIEW_REGEX =
  /^https:\/\/my-profile(-[a-z0-9-]+-nagendra-kumars-projects)?\.vercel\.app$/;

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/+$/, "");
      if (env.clientUrls.includes(cleanOrigin)) return callback(null, true);
      if (PROJECT_VERCEL_PREVIEW_REGEX.test(cleanOrigin)) return callback(null, true);
      if (!env.isProd && /^http:\/\/localhost:\d+$/.test(cleanOrigin)) {
        return callback(null, true);
      }
      return callback(new Error("CORS policy: Origin not allowed"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-refresh-token"],
  })
);

// Logging
app.use(morgan(env.isProd ? "combined" : "dev"));

// Body & cookie parsers
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(cookieParser());

// Serve uploaded assets from local disk first, then fall back to MongoDB StoredFile (survives Render restarts)
app.use("/uploads", express.static(path.resolve(__dirname, "../uploads")));
app.get("/uploads/:folder/:filename", async (req, res, next) => {
  try {
    const folder = String(req.params.folder || "").replace(/[^a-zA-Z0-9_-]/g, "");
    const filename = String(req.params.filename || "").replace(/[^a-zA-Z0-9._-]/g, "");
    if (!folder || !filename) return next();
    const doc = await StoredFile.findOne({ key: `${folder}/${filename}` }).select("+data");
    if (!doc || !doc.data) return next();
    res.setHeader("Content-Type", doc.mimeType || "application/octet-stream");
    res.setHeader("Content-Length", String(doc.data.length));
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    res.send(doc.data);
  } catch (err) {
    next(err);
  }
});

// Health check endpoint (for Render / uptime monitors)
app.get("/health", (_req, res) => {
  const dbStatus = getDBStatus();
  const healthy = dbStatus === "connected";
  res.status(healthy ? 200 : 503).json({
    status: healthy ? "ok" : "degraded",
    service: "nagendra-portfolio-api",
    environment: env.nodeEnv,
    database: dbStatus,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Dynamic sitemap
app.get("/sitemap.xml", getSitemap);

// Rate-limited API routes
app.use("/api/v1", apiLimiter, apiRoutes);

// 404 & centralized error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
