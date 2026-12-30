import { Admin } from "../models/Admin.js";
import { verifyAccessToken } from "../services/tokenService.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const extractToken = (req) => {
  if (req.cookies?.accessToken) return req.cookies.accessToken;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
};

export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw new ApiError(401, "Authentication required. Please log in.");
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch {
    throw new ApiError(401, "Invalid or expired access token.");
  }

  if (decoded.type !== "access") {
    throw new ApiError(401, "Invalid token type.");
  }

  const admin = await Admin.findById(decoded.sub);
  if (!admin) {
    throw new ApiError(401, "Account no longer exists.");
  }

  req.admin = admin;
  next();
});

export const optionalAuth = async (req, _res, next) => {
  try {
    const token = extractToken(req);
    if (!token) return next();
    const decoded = verifyAccessToken(token);
    if (decoded.type !== "access") return next();
    const admin = await Admin.findById(decoded.sub);
    if (admin) req.admin = admin;
  } catch {
    // Ignore invalid optional tokens
  }
  next();
};

export const authorizeRoles = (...allowedRoles) => (req, _res, next) => {
  if (!req.admin || !allowedRoles.includes(req.admin.role)) {
    throw new ApiError(403, "You do not have permission to perform this action.");
  }
  next();
};

export const requireAdmin = [authenticate, authorizeRoles("admin", "superadmin")];
