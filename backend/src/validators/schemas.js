import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || /^https?:\/\/.+/i.test(val) || val.startsWith("/"),
    "Must be a valid http(s) URL or relative path"
  )
  .optional()
  .default("");

const imageAssetSchema = z
  .object({
    url: z.string().trim().optional().default(""),
    publicId: z.string().trim().optional().default(""),
  })
  .optional();

export const loginSchema = z.object({
  email: z.string().trim().email("Please provide a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const projectSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(120),
  slug: z.string().trim().optional(),
  shortDescription: z.string().trim().min(10, "Short description must be at least 10 characters").max(300),
  description: z.string().trim().min(10, "Description is required"),
  category: z.enum(["Full-Stack", "Frontend", "Backend", "Enterprise", "Other"]).optional().default("Full-Stack"),
  technologies: z.array(z.string().trim().min(1)).optional().default([]),
  features: z.array(z.string().trim().min(1)).optional().default([]),
  coverImage: imageAssetSchema,
  gallery: z.array(z.object({ url: z.string().trim(), publicId: z.string().trim().optional().default("") })).optional().default([]),
  githubUrl: optionalUrl,
  liveUrl: optionalUrl,
  status: z.enum(["Completed", "In Progress", "Planned"]).optional().default("Completed"),
  featured: z.boolean().optional().default(false),
  published: z.boolean().optional().default(true),
  order: z.coerce.number().int().optional().default(0),
});

export const projectUpdateSchema = projectSchema.partial();

export const skillSchema = z.object({
  name: z.string().trim().min(1, "Skill name is required").max(80),
  category: z.enum(["Frontend", "Backend", "Database", "Languages", "Tools & APIs", "Other"]),
  proficiency: z.coerce.number().min(0).max(100).optional().default(75),
  icon: z.string().trim().optional().default(""),
  description: z.string().trim().max(200).optional().default(""),
  order: z.coerce.number().int().optional().default(0),
  published: z.boolean().optional().default(true),
});

export const skillUpdateSchema = skillSchema.partial();

export const experienceSchema = z.object({
  role: z.string().trim().min(2, "Role is required").max(120),
  company: z.string().trim().min(2, "Company is required").max(120),
  employmentType: z.enum(["Internship", "Full-Time", "Part-Time", "Contract", "Freelance"]).optional().default("Internship"),
  location: z.string().trim().optional().default(""),
  startDate: z.string().trim().optional().default(""),
  endDate: z.string().trim().optional().default(""),
  current: z.boolean().optional().default(false),
  description: z.string().trim().optional().default(""),
  highlights: z.array(z.string().trim().min(1)).optional().default([]),
  technologies: z.array(z.string().trim().min(1)).optional().default([]),
  order: z.coerce.number().int().optional().default(0),
  published: z.boolean().optional().default(true),
});

export const experienceUpdateSchema = experienceSchema.partial();

export const educationSchema = z.object({
  degree: z.string().trim().min(2, "Degree is required").max(150),
  institution: z.string().trim().optional().default(""),
  fieldOfStudy: z.string().trim().optional().default("Computer Science"),
  location: z.string().trim().optional().default(""),
  startYear: z.string().trim().optional().default(""),
  endYear: z.string().trim().optional().default(""),
  grade: z.string().trim().optional().default(""),
  description: z.string().trim().optional().default(""),
  coursework: z.array(z.string().trim().min(1)).optional().default([]),
  order: z.coerce.number().int().optional().default(0),
  published: z.boolean().optional().default(true),
});

export const educationUpdateSchema = educationSchema.partial();

export const serviceSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(120),
  shortDescription: z.string().trim().min(10, "Short description is required").max(300),
  description: z.string().trim().optional().default(""),
  icon: z.string().trim().optional().default("Code2"),
  features: z.array(z.string().trim().min(1)).optional().default([]),
  technologies: z.array(z.string().trim().min(1)).optional().default([]),
  order: z.coerce.number().int().optional().default(0),
  published: z.boolean().optional().default(true),
});

export const serviceUpdateSchema = serviceSchema.partial();

export const blogSchema = z.object({
  title: z.string().trim().min(3, "Title is required").max(160),
  slug: z.string().trim().optional(),
  excerpt: z.string().trim().min(10, "Excerpt is required").max(350),
  content: z.string().trim().min(20, "Content is required"),
  category: z.string().trim().optional().default("Engineering"),
  tags: z.array(z.string().trim().min(1)).optional().default([]),
  coverImage: imageAssetSchema,
  author: z.string().trim().optional().default("Nagendra Kumar Sharma"),
  readingTime: z.coerce.number().int().min(1).max(60).optional(),
  published: z.boolean().optional().default(false),
});

export const blogUpdateSchema = blogSchema.partial();

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  email: z.string().trim().email("Please enter a valid email address."),
  subject: z.string().trim().min(3, "Subject must be at least 3 characters.").max(160),
  message: z.string().trim().min(10, "Message must be at least 10 characters.").max(4000),
  website: z.string().optional().default(""), // honeypot spam field
});

export const contactStatusSchema = z.object({
  isRead: z.boolean().optional(),
  status: z.enum(["new", "read", "replied", "archived"]).optional(),
});

export const subscriberSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  source: z.string().trim().optional().default("footer"),
});

const hexColor = z
  .string()
  .trim()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Must be a valid HEX color (e.g. #8b5cf6)");

export const settingsUpdateSchema = z.object({
  profile: z
    .object({
      name: z.string().trim().min(1).max(120).optional(),
      role: z.string().trim().max(120).optional(),
      headline: z.string().trim().max(240).optional(),
      bio: z.string().trim().max(1500).optional(),
      aboutDetails: z.string().trim().max(3000).optional(),
      location: z.string().trim().max(120).optional(),
      availability: z.string().trim().max(120).optional(),
      email: z.string().trim().optional(),
      phone: z.string().trim().optional(),
      avatar: imageAssetSchema,
      resume: z
        .object({
          url: z.string().trim().optional(),
          publicId: z.string().trim().optional(),
          fileName: z.string().trim().optional(),
          updatedAt: z.any().optional(),
        })
        .optional(),
    })
    .optional(),
  hero: z
    .object({
      badge: z.string().trim().max(100).optional(),
      greeting: z.string().trim().max(80).optional(),
      title: z.string().trim().max(120).optional(),
      subtitle: z.string().trim().max(400).optional(),
      primaryCtaLabel: z.string().trim().max(60).optional(),
      primaryCtaLink: z.string().trim().max(200).optional(),
      secondaryCtaLabel: z.string().trim().max(60).optional(),
      secondaryCtaLink: z.string().trim().max(200).optional(),
    })
    .optional(),
  socials: z
    .object({
      github: optionalUrl,
      linkedin: optionalUrl,
      twitter: optionalUrl,
      portfolio: optionalUrl,
      email: z.string().trim().optional(),
    })
    .optional(),
  branding: z
    .object({
      siteName: z.string().trim().max(100).optional(),
      logoPrefix: z.string().trim().max(40).optional(),
      logoAccent: z.string().trim().max(40).optional(),
      faviconUrl: z.string().trim().max(300).optional(),
      maintenanceMode: z.boolean().optional(),
      isPublic: z.boolean().optional(),
    })
    .optional(),
  theme: z
    .object({
      preset: z.string().trim().max(40).optional(),
      primaryColor: hexColor.optional(),
      secondaryColor: hexColor.optional(),
      accentColor: hexColor.optional(),
      gradientStart: hexColor.optional(),
      gradientEnd: hexColor.optional(),
      gradientDirection: z.enum(["to right", "135deg", "to bottom", "45deg", "90deg"]).optional(),
      gradientIntensity: z.coerce.number().min(0).max(0.45).optional(),
      backgroundColor: hexColor.optional(),
      cardBackground: hexColor.optional(),
      borderColor: hexColor.optional(),
      borderRadius: z.string().trim().max(20).optional(),
    })
    .optional(),
  animations: z
    .object({
      enabled: z.boolean().optional(),
      intensity: z.enum(["minimal", "normal", "enhanced"]).optional(),
      duration: z.coerce.number().min(0.1).max(1.5).optional(),
      scrollReveal: z.boolean().optional(),
      hoverEffects: z.boolean().optional(),
      pageTransitions: z.boolean().optional(),
      backgroundEffects: z.boolean().optional(),
    })
    .optional(),
  sections: z
    .array(
      z.object({
        key: z.string().trim().min(1),
        label: z.string().trim().min(1),
        title: z.string().trim().max(120).optional().default(""),
        subtitle: z.string().trim().max(240).optional().default(""),
        enabled: z.boolean().default(true),
        order: z.coerce.number().int().default(0),
      })
    )
    .optional(),
  navigation: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(40),
        to: z.string().trim().min(1).max(200),
        enabled: z.boolean().default(true),
        order: z.coerce.number().int().default(0),
      })
    )
    .optional(),
  footer: z
    .object({
      copyrightText: z.string().trim().max(200).optional(),
      builtWithText: z.string().trim().max(80).optional(),
      showLinks: z.boolean().optional(),
    })
    .optional(),
  seo: z
    .object({
      siteTitle: z.string().trim().max(160).optional(),
      metaDescription: z.string().trim().max(320).optional(),
      keywords: z.array(z.string().trim()).optional(),
      ogImage: imageAssetSchema,
    })
    .optional(),
});

export const analyticsTrackSchema = z.object({
  type: z
    .enum(["pageview", "project_view", "blog_view", "resume_view", "contact_submit"])
    .optional()
    .default("pageview"),
  path: z.string().trim().min(1).max(300),
  referrer: z.string().trim().max(300).optional().default(""),
});
