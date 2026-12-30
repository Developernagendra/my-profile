import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../lib/api";

const SiteContext = createContext(null);

const defaultSettings = {
  profile: {
    name: "Nagendra Kumar Sharma",
    role: "Full-Stack Developer",
    headline: "Building full-stack web applications with MERN Stack & Java.",
    bio: "B.Tech Computer Science graduate (2024) and former Software Trainee Intern at Bharti Airtel Ltd.",
    aboutDetails: "",
    location: "India",
    availability: "Open to opportunities",
    email: "",
    phone: "",
    avatar: { url: "", publicId: "" },
    resume: { url: "", publicId: "", fileName: "" },
  },
  hero: {
    badge: "Full-Stack MERN & Java Developer",
    greeting: "Hi, I'm",
    title: "Nagendra Kumar Sharma",
    subtitle:
      "B.Tech Computer Science graduate (2024) building responsive, scalable full-stack web applications with React.js, Node.js, Express.js, MongoDB, and Spring Boot.",
    primaryCtaLabel: "Explore Projects",
    primaryCtaLink: "/projects",
    secondaryCtaLabel: "Contact Me",
    secondaryCtaLink: "/contact",
  },
  socials: { github: "", linkedin: "", twitter: "", portfolio: "", email: "" },
  seo: {
    siteTitle: "Nagendra Kumar Sharma | Full-Stack MERN Developer",
    metaDescription: "Portfolio of Nagendra Kumar Sharma, Full-Stack MERN & Java Developer.",
    keywords: [],
    ogImage: { url: "", publicId: "" },
  },
};

export const SiteProvider = ({ children }) => {
  const [settings, setSettings] = useState(defaultSettings);
  const [stats, setStats] = useState({ projects: 0, skills: 0, experience: 0, blogs: 0, education: 0 });
  const [resume, setResume] = useState(null);
  const [loaded, setLoaded] = useState(false);

  const apiBase = import.meta.env.VITE_API_URL || "/api/v1";
  const resumeViewUrl = resume ? `${apiBase}/resume/view?v=${encodeURIComponent(resume.updatedAt || resume._id)}` : "";
  const resumeDownloadUrl = resume
    ? `${apiBase}/resume/download?v=${encodeURIComponent(resume.updatedAt || resume._id)}`
    : "";

  const refreshSite = useCallback(async () => {
    try {
      const [settingsRes, statsRes, resumeRes] = await Promise.all([
        api.get("/settings"),
        api.get("/analytics/public-stats"),
        api.get("/resume").catch(() => ({ data: { data: null } })),
      ]);
      if (settingsRes.data?.data) setSettings(settingsRes.data.data);
      if (statsRes.data?.data) setStats(statsRes.data.data);
      setResume(resumeRes.data?.data || null);
    } catch {
      // Fall back to default metadata silently if backend unreachable
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    refreshSite();
  }, [refreshSite]);

  const trackPageView = useCallback((path, type = "pageview") => {
    if (!path || path.startsWith("/admin")) return;
    api
      .post("/analytics/track", {
        type,
        path,
        referrer: typeof document !== "undefined" ? document.referrer || "" : "",
      })
      .catch(() => {});
  }, []);

  return (
    <SiteContext.Provider
      value={{
        settings,
        stats,
        resume,
        resumeViewUrl,
        resumeDownloadUrl,
        loaded,
        refreshSite,
        trackPageView,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
};

export const useSite = () => {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite must be used within SiteProvider");
  return ctx;
};
