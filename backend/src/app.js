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

// Serve locally uploaded assets (used when Cloudinary is unconfigured or returns 403 in dev)
app.use("/uploads", express.static(path.resolve(__dirname, "../uploads")));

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
