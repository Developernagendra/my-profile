import crypto from "crypto";
import { Analytics } from "../models/Analytics.js";
import { Project } from "../models/Project.js";
import { Skill } from "../models/Skill.js";
import { Experience } from "../models/Experience.js";
import { Education } from "../models/Education.js";
import { Blog } from "../models/Blog.js";
import { ContactMessage } from "../models/ContactMessage.js";
import { Subscriber } from "../models/Subscriber.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const detectDevice = (userAgent = "") => {
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet/.test(ua)) return "tablet";
  if (/mobile|android|iphone|ipod/.test(ua)) return "mobile";
  if (ua.length > 0) return "desktop";
  return "unknown";
};

export const trackEvent = asyncHandler(async (req, res) => {
  const { type, path, referrer } = req.body;
  const dateKey = new Date().toISOString().slice(0, 10);
  const ua = String(req.headers["user-agent"] || "");
  const visitorHash = crypto
    .createHash("sha256")
    .update(`${req.ip}-${ua}-${dateKey}`)
    .digest("hex")
    .slice(0, 24);

  await Analytics.create({
    type,
    path: String(path).slice(0, 300),
    referrer: String(referrer || "").slice(0, 300),
    device: detectDevice(ua),
    visitorHash,
    dateKey,
  });

  res.status(201).json(new ApiResponse(201, "Event tracked"));
});

export const getPublicStats = asyncHandler(async (_req, res) => {
  const [projectsCount, skillsCount, experienceCount, blogsCount, educationCount] =
    await Promise.all([
      Project.countDocuments({ published: true }),
      Skill.countDocuments({ published: true }),
      Experience.countDocuments({ published: true }),
      Blog.countDocuments({ published: true }),
      Education.countDocuments({ published: true }),
    ]);

  res.status(200).json(
    new ApiResponse(200, "Public portfolio counts", {
      projects: projectsCount,
      skills: skillsCount,
      experience: experienceCount,
      blogs: blogsCount,
      education: educationCount,
    })
  );
});

export const getDashboardSummary = asyncHandler(async (_req, res) => {
  const today = new Date();
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  const startDateKey = days[0];

  const [
    totalViews,
    uniqueVisitorHashes,
    totalProjects,
    publishedProjects,
    totalMessages,
    unreadMessages,
    totalBlogs,
    publishedBlogs,
    totalSkills,
    totalSubscribers,
    recentMessages,
    recentProjects,
    recentBlogs,
    dailyAgg,
    topPagesAgg,
    deviceAgg,
  ] = await Promise.all([
    Analytics.countDocuments({ type: "pageview" }),
    Analytics.distinct("visitorHash", { type: "pageview" }),
    Project.countDocuments(),
    Project.countDocuments({ published: true }),
    ContactMessage.countDocuments(),
    ContactMessage.countDocuments({ isRead: false }),
    Blog.countDocuments(),
    Blog.countDocuments({ published: true }),
    Skill.countDocuments(),
    Subscriber.countDocuments({ active: true }),
    ContactMessage.find().sort({ createdAt: -1 }).limit(5).select("name email subject status isRead createdAt"),
    Project.find().sort({ updatedAt: -1 }).limit(4).select("title slug published updatedAt views"),
    Blog.find().sort({ updatedAt: -1 }).limit(4).select("title slug published updatedAt views"),
    Analytics.aggregate([
      { $match: { type: "pageview", dateKey: { $gte: startDateKey } } },
      {
        $group: {
          _id: "$dateKey",
          views: { $sum: 1 },
          visitors: { $addToSet: "$visitorHash" },
        },
      },
      { $project: { _id: 1, views: 1, uniqueVisitors: { $size: "$visitors" } } },
      { $sort: { _id: 1 } },
    ]),
    Analytics.aggregate([
      { $match: { type: "pageview" } },
      { $group: { _id: "$path", views: { $sum: 1 } } },
      { $sort: { views: -1 } },
      { $limit: 6 },
    ]),
    Analytics.aggregate([
      { $match: { type: "pageview" } },
      { $group: { _id: "$device", count: { $sum: 1 } } },
    ]),
  ]);

  const dailyMap = new Map(dailyAgg.map((row) => [row._id, row]));
  const trafficChart = days.map((dateKey) => {
    const row = dailyMap.get(dateKey);
    return {
      date: dateKey.slice(5), // MM-DD
      fullDate: dateKey,
      views: row?.views || 0,
      visitors: row?.uniqueVisitors || 0,
    };
  });

  const recentActivity = [
    ...recentMessages.map((m) => ({
      id: `msg-${m._id}`,
      type: "message",
      title: `Message from ${m.name}`,
      subtitle: m.subject,
      timestamp: m.createdAt,
      badge: m.isRead ? "Read" : "Unread",
    })),
    ...recentProjects.map((p) => ({
      id: `proj-${p._id}`,
      type: "project",
      title: `Project: ${p.title}`,
      subtitle: p.published ? "Published" : "Draft",
      timestamp: p.updatedAt,
      badge: `${p.views} views`,
    })),
    ...recentBlogs.map((b) => ({
      id: `blog-${b._id}`,
      type: "blog",
      title: `Blog: ${b.title}`,
      subtitle: b.published ? "Published" : "Draft",
      timestamp: b.updatedAt,
      badge: `${b.views} views`,
    })),
  ]
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 8);

  res.status(200).json(
    new ApiResponse(200, "Dashboard analytics retrieved", {
      totals: {
        views: totalViews,
        uniqueVisitors: uniqueVisitorHashes.filter(Boolean).length,
        projects: totalProjects,
        publishedProjects,
        messages: totalMessages,
        unreadMessages,
        blogs: totalBlogs,
        publishedBlogs,
        skills: totalSkills,
        subscribers: totalSubscribers,
      },
      trafficChart,
      topPages: topPagesAgg.map((p) => ({ path: p._id, views: p.views })),
      devices: deviceAgg.map((d) => ({ name: d._id || "unknown", value: d.count })),
      recentActivity,
    })
  );
});
