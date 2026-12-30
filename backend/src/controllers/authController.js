import { Admin } from "../models/Admin.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  clearAuthCookies,
  hashToken,
  setAccessCookie,
  setAuthCookies,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../services/tokenService.js";

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const admin = await Admin.findOne({ email: email.toLowerCase() }).select(
    "+password +refreshTokenHash"
  );
  if (!admin) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const isMatch = await admin.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const accessToken = signAccessToken(admin);
  // Keep existing valid refresh token hash so other open browser tabs don't get logged out
  const refreshToken = signRefreshToken(admin);
  admin.refreshTokenHash = hashToken(refreshToken);
  admin.lastLoginAt = new Date();
  await admin.save();

  setAuthCookies(res, accessToken, refreshToken);

  res
    .status(200)
    .json(
      new ApiResponse(200, "Logged in successfully", {
        admin: admin.toSafeObject(),
        accessToken,
        refreshToken,
      })
    );
});

export const refresh = asyncHandler(async (req, res) => {
  const token =
    req.cookies?.refreshToken ||
    req.body?.refreshToken ||
    req.headers["x-refresh-token"];
  if (!token) {
    throw new ApiError(401, "Session expired. Please log in again.");
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    clearAuthCookies(res);
    throw new ApiError(401, "Session expired. Please log in again.");
  }

  if (decoded.type !== "refresh") {
    throw new ApiError(401, "Invalid token type.");
  }

  const admin = await Admin.findById(decoded.sub).select("+refreshTokenHash");
  if (!admin) {
    clearAuthCookies(res);
    throw new ApiError(401, "Account not found. Please log in again.");
  }

  // Only reject if explicitly logged out (refreshTokenHash === null)
  if (!admin.refreshTokenHash) {
    clearAuthCookies(res);
    throw new ApiError(401, "You have been logged out. Please log in again.");
  }

  // Issue a fresh accessToken without rotating/breaking refreshToken across tabs
  const newAccessToken = signAccessToken(admin);
  setAccessCookie(res, newAccessToken);

  res
    .status(200)
    .json(
      new ApiResponse(200, "Session refreshed", {
        admin: admin.toSafeObject(),
        accessToken: newAccessToken,
      })
    );
});

export const logout = asyncHandler(async (req, res) => {
  const token =
    req.cookies?.refreshToken ||
    req.body?.refreshToken ||
    req.headers["x-refresh-token"];
  if (token) {
    try {
      const decoded = verifyRefreshToken(token);
      await Admin.findByIdAndUpdate(decoded.sub, { refreshTokenHash: null });
    } catch {
      // Ignore expired tokens during logout
    }
  }
  clearAuthCookies(res);
  res.status(200).json(new ApiResponse(200, "Logged out successfully"));
});

export const getMe = asyncHandler(async (req, res) => {
  res
    .status(200)
    .json(new ApiResponse(200, "Authenticated admin", { admin: req.admin.toSafeObject() }));
});
