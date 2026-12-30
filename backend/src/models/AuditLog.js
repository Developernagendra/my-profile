import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", required: true },
    adminEmail: { type: String, required: true },
    action: {
      type: String,
      enum: ["create", "update", "delete", "publish", "unpublish", "upload", "discard"],
      required: true,
    },
    entity: { type: String, required: true },
    entityId: { type: String, default: "" },
    summary: { type: String, required: true },
  },
  { timestamps: true }
);

auditLogSchema.index({ createdAt: -1 });

export const AuditLog = mongoose.model("AuditLog", auditLogSchema);
