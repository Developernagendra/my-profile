import { AuditLog } from "../models/AuditLog.js";

export const logAudit = async (req, { action, entity, entityId = "", summary }) => {
  try {
    if (!req?.admin) return;
    await AuditLog.create({
      adminId: req.admin._id,
      adminEmail: req.admin.email,
      action,
      entity,
      entityId: String(entityId || ""),
      summary,
    });
  } catch {
    // Non-blocking audit logging
  }
};
