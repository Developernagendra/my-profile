import mongoose from "mongoose";

const defaultSections = [
  { key: "hero", label: "Hero Banner", title: "Nagendra Kumar", subtitle: "Full Stack Developer", enabled: true, order: 1 },
  { key: "aboutSkills", label: "About Me & Skills", title: "About Me", subtitle: "My Skills", enabled: true, order: 2 },
  { key: "featuredProjects", label: "Featured Projects", title: "Featured Projects", subtitle: "Some of my best work", enabled: true, order: 3 },
  { key: "featureStrip", label: "Education, Contact & CTA", title: "Have a Project in Mind?", subtitle: "Let's turn your idea into reality.", enabled: true, order: 4 },
];

const defaultNavigation = [
  { label: "Home", to: "/", enabled: true, order: 1 },
  { label: "About", to: "/about", enabled: true, order: 2 },
  { label: "Projects", to: "/projects", enabled: true, order: 3 },
  { label: "Skills", to: "/skills", enabled: true, order: 4 },
  { label: "Experience", to: "/experience", enabled: true, order: 5 },
  { label: "Contact", to: "/contact", enabled: true, order: 6 },
];

const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: "global",
    },
    branding: {
      siteName: { type: String, default: "Code with Nagendra" },
      logoPrefix: { type: String, default: "Code with" },
      logoAccent: { type: String, default: "Nagendra" },
      faviconUrl: { type: String, default: "/favicon.svg" },
      maintenanceMode: { type: Boolean, default: false },
      isPublic: { type: Boolean, default: true },
    },
    profile: {
      name: { type: String, default: "Nagendra Kumar Sharma" },
      role: { type: String, default: "Full Stack Developer" },
      headline: {
        type: String,
        default: "Building reliable full-stack web applications with MERN & Java.",
      },
      bio: {
        type: String,
        default:
          "Computer Science graduate (B.Tech, 2024) and former Software Trainee Intern at Bharti Airtel Ltd., focused on full-stack web engineering with React.js, Node.js, Express.js, MongoDB, Java, and Spring Boot.",
      },
      aboutDetails: {
        type: String,
        default:
          "I enjoy designing clean REST APIs, structured databases, and responsive user interfaces. My technical toolkit spans the MERN stack alongside Java, Spring Boot, Hibernate, and SQL.",
      },
      location: { type: String, default: "India" },
      availability: { type: String, default: "Open to Opportunities" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
      whatsapp: { type: String, default: "" },
      avatar: {
        url: { type: String, default: "/images/profile-nagendra.jpg" },
        publicId: { type: String, default: "" },
      },
      resume: {
        url: { type: String, default: "" },
        publicId: { type: String, default: "" },
        fileName: { type: String, default: "" },
        updatedAt: { type: Date, default: null },
      },
    },
    hero: {
      badge: { type: String, default: "Hello, I'm" },
      greeting: { type: String, default: "Hello, I'm" },
      title: { type: String, default: "Nagendra Kumar" },
      subtitle: {
        type: String,
        default:
          "I build modern full-stack web applications and scalable solutions using MERN Stack, Java, and Spring Boot.",
      },
      primaryCtaLabel: { type: String, default: "View My Projects" },
      primaryCtaLink: { type: String, default: "/projects" },
      secondaryCtaLabel: { type: String, default: "Contact Me" },
      secondaryCtaLink: { type: String, default: "/contact" },
    },
    socials: {
      github: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      twitter: { type: String, default: "" },
      portfolio: { type: String, default: "" },
      email: { type: String, default: "" },
    },
    theme: {
      preset: { type: String, default: "code-nagendra" },
      primaryColor: { type: String, default: "#7c3aed" },
      secondaryColor: { type: String, default: "#38bdf8" },
      accentColor: { type: String, default: "#c084fc" },
      gradientStart: { type: String, default: "#7c3aed" },
      gradientEnd: { type: String, default: "#3b82f6" },
      gradientDirection: { type: String, default: "90deg" },
      gradientIntensity: { type: Number, min: 0, max: 0.45, default: 0.22 },
      backgroundColor: { type: String, default: "#06061a" },
      cardBackground: { type: String, default: "#0d0d26" },
      borderColor: { type: String, default: "#26264a" },
      borderRadius: { type: String, default: "18px" },
    },
    animations: {
      enabled: { type: Boolean, default: true },
      intensity: {
        type: String,
        enum: ["minimal", "normal", "enhanced"],
        default: "normal",
      },
      duration: { type: Number, min: 0.1, max: 1.5, default: 0.45 },
      scrollReveal: { type: Boolean, default: true },
      hoverEffects: { type: Boolean, default: true },
      pageTransitions: { type: Boolean, default: true },
      backgroundEffects: { type: Boolean, default: true },
    },
    sections: {
      type: [
        {
          key: { type: String, required: true },
          label: { type: String, required: true },
          title: { type: String, default: "" },
          subtitle: { type: String, default: "" },
          enabled: { type: Boolean, default: true },
          order: { type: Number, default: 0 },
        },
      ],
      default: defaultSections,
    },
    navigation: {
      type: [
        {
          label: { type: String, required: true },
          to: { type: String, required: true },
          enabled: { type: Boolean, default: true },
          order: { type: Number, default: 0 },
        },
      ],
      default: defaultNavigation,
    },
    footer: {
      copyrightText: { type: String, default: "Code with Nagendra. All Rights Reserved." },
      builtWithText: { type: String, default: "React.js" },
      showLinks: { type: Boolean, default: true },
    },
    seo: {
      siteTitle: {
        type: String,
        default: "Code with Nagendra | Full Stack Developer",
      },
      metaDescription: {
        type: String,
        default:
          "Portfolio of Nagendra Kumar Sharma, Full-Stack Developer specializing in MERN Stack, Java, and Spring Boot.",
      },
      keywords: {
        type: [String],
        default: ["Nagendra Kumar Sharma", "MERN Stack Developer", "Full-Stack Developer"],
      },
      ogTitle: { type: String, default: "" },
      ogDescription: { type: String, default: "" },
      robotsIndex: { type: Boolean, default: true },
      ogImage: {
        url: { type: String, default: "" },
        publicId: { type: String, default: "" },
      },
    },
    draft: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    publishedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export const SiteSettings = mongoose.model("SiteSettings", siteSettingsSchema);
