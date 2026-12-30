import { AuditLog } from "../models/AuditLog.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listAuditLogs = asyncHandler(async (req, res) => {
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(limit);
  res.status(200).json(new ApiResponse(200, "Audit logs retrieved", logs));
});
