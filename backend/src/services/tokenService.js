import jwt from "jsonwebtoken";
import crypto from "crypto";
import { env } from "../config/env.js";

export const signAccessToken = (admin) =>
  jwt.sign(
    {
      sub: admin._id.toString(),
      email: admin.email,
      role: admin.role,
      type: "access",
    },
    env.jwt.accessSecret,
    { expiresIn: env.jwt.accessExpires || "7d" }
  );

export const signRefreshToken = (admin) =>
  jwt.sign(
    {
      sub: admin._id.toString(),
      role: admin.role,
      type: "refresh",
      jti: crypto.randomBytes(16).toString("hex"),
    },
    env.jwt.refreshSecret,
    { expiresIn: env.jwt.refreshExpires || "30d" }
  );

export const verifyAccessToken = (token) => jwt.verify(token, env.jwt.accessSecret);

export const verifyRefreshToken = (token) => jwt.verify(token, env.jwt.refreshSecret);

export const hashToken = (token) =>
  crypto.createHash("sha256").update(String(token)).digest("hex");

export const getCookieOptions = (maxAgeMs) => ({
  httpOnly: true,
  secure: env.cookie.secure,
  sameSite: env.cookie.sameSite,
  path: "/",
  ...(maxAgeMs ? { maxAge: maxAgeMs } : {}),
});

const ACCESS_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const REFRESH_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export const setAccessCookie = (res, accessToken) => {
  res.cookie("accessToken", accessToken, getCookieOptions(ACCESS_MAX_AGE_MS));
};

export const setAuthCookies = (res, accessToken, refreshToken) => {
  res.cookie("accessToken", accessToken, getCookieOptions(ACCESS_MAX_AGE_MS));
  res.cookie("refreshToken", refreshToken, getCookieOptions(REFRESH_MAX_AGE_MS));
};

export const clearAuthCookies = (res) => {
  res.clearCookie("accessToken", getCookieOptions());
  res.clearCookie("refreshToken", getCookieOptions());
};
