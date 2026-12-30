import crypto from "crypto";
import { ContactMessage } from "../models/ContactMessage.js";
import { Analytics } from "../models/Analytics.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { buildPaginationMeta, getPagination } from "../utils/pagination.js";
import { sendContactNotification } from "../services/emailService.js";

const hashIp = (ip) => crypto.createHash("sha256").update(String(ip || "")).digest("hex");

export const submitContact = asyncHandler(async (req, res) => {
  // Honeypot spam trap
  if (req.body.website && req.body.website.trim() !== "") {
    return res
      .status(200)
      .json(new ApiResponse(200, "Thank you for your message. I will get back to you soon."));
  }

  const { name, email, subject, message } = req.body;
  const contactMessage = await ContactMessage.create({
    name,
    email,
    subject,
    message,
    ipHash: hashIp(req.ip),
    userAgent: String(req.headers["user-agent"] || "").slice(0, 250),
  });

  const emailSent = await sendContactNotification(contactMessage);
  if (emailSent) {
    contactMessage.emailSent = true;
    await contactMessage.save();
  }

  const dateKey = new Date().toISOString().slice(0, 10);
  Analytics.create({
    type: "contact_submit",
    path: "/contact",
    dateKey,
    visitorHash: hashIp(`${req.ip}-${dateKey}`),
  }).catch(() => {});

  res.status(201).json(
    new ApiResponse(201, "Your message has been sent successfully.", {
      id: contactMessage._id,
      emailSent,
    })
  );
});

export const listMessages = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 15, 50);
  const filter = {};

  if (req.query.status && req.query.status !== "all") {
    filter.status = req.query.status;
  }
  if (req.query.isRead === "true") filter.isRead = true;
  if (req.query.isRead === "false") filter.isRead = false;
  if (req.query.search) {
    const regex = new RegExp(String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ name: regex }, { email: regex }, { subject: regex }, { message: regex }];
  }

  const [messages, total, unreadCount] = await Promise.all([
    ContactMessage.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    ContactMessage.countDocuments(filter),
    ContactMessage.countDocuments({ isRead: false }),
  ]);

  res.status(200).json(
    new ApiResponse(200, "Messages retrieved", messages, {
      ...buildPaginationMeta({ total, page, limit }),
      unreadCount,
    })
  );
});

export const updateMessageStatus = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findById(req.params.id);
  if (!message) {
    throw new ApiError(404, "Message not found.");
  }

  if (typeof req.body.isRead === "boolean") {
    message.isRead = req.body.isRead;
    if (!req.body.status) {
      message.status = req.body.isRead ? "read" : "new";
    }
  }
  if (req.body.status) {
    message.status = req.body.status;
    if (req.body.status === "new") message.isRead = false;
    else if (["read", "replied", "archived"].includes(req.body.status)) {
      message.isRead = true;
    }
  }

  await message.save();
  res.status(200).json(new ApiResponse(200, "Message updated", message));
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!message) {
    throw new ApiError(404, "Message not found.");
  }
  res.status(200).json(new ApiResponse(200, "Message deleted successfully"));
});
