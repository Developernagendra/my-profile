import { Project } from "../models/Project.js";
import { Blog } from "../models/Blog.js";
import { env } from "../config/env.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const staticRoutes = [
  "",
  "/about",
  "/skills",
  "/experience",
  "/education",
  "/projects",
  "/services",
  "/resume",
  "/blog",
  "/contact",
];

export const getSitemap = asyncHandler(async (_req, res) => {
  const baseUrl = env.siteUrl.replace(/\/$/, "");
  const [projects, blogs] = await Promise.all([
    Project.find({ published: true }).select("slug updatedAt"),
    Blog.find({ published: true }).select("slug updatedAt"),
  ]);

  const urls = [
    ...staticRoutes.map((route) => ({
      loc: `${baseUrl}${route || "/"}`,
      lastmod: new Date().toISOString().slice(0, 10),
      priority: route === "" ? "1.0" : "0.8",
    })),
    ...projects.map((p) => ({
      loc: `${baseUrl}/projects/${p.slug}`,
      lastmod: (p.updatedAt || new Date()).toISOString().slice(0, 10),
      priority: "0.7",
    })),
    ...blogs.map((b) => ({
      loc: `${baseUrl}/blog/${b.slug}`,
      lastmod: (b.updatedAt || new Date()).toISOString().slice(0, 10),
      priority: "0.6",
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  res.header("Content-Type", "application/xml").status(200).send(xml);
});
