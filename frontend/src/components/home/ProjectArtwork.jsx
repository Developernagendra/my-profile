import { useEffect, useState } from "react";
import { QrCode, Heart, GraduationCap, Code2, Sparkles } from "lucide-react";
import { resolveMediaUrl } from "../../lib/api";

const bundledBanners = {
  dukaanos: "/images/project-dukaanos.jpg",
  shaadisaathi: "/images/project-shaadisaathi.jpg",
  teacheros: "/images/project-teacheros.jpg",
  "developer-portfolio": "/images/project-portfolio.jpg",
};

const themes = {
  lumera: {
    bg: "linear-gradient(135deg, #292524 0%, #44403c 48%, #92400e 100%)",
    icon: Sparkles,
    label: "Interior Design Studio",
    accent: "rgba(253,230,138,0.22)",
  },
  dukaanos: {
    bg: "linear-gradient(135deg, #312e81 0%, #4c1d95 48%, #0284c7 100%)",
    icon: QrCode,
    label: "Shop & Billing POS",
    accent: "rgba(255,255,255,0.18)",
  },
  shaadisaathi: {
    bg: "linear-gradient(135deg, #831843 0%, #9d174d 45%, #7c3aed 100%)",
    icon: Heart,
    label: "Wedding Planning Platform",
    accent: "rgba(251,207,232,0.22)",
  },
  teacheros: {
    bg: "linear-gradient(135deg, #0c4a6e 0%, #1d4ed8 55%, #4f46e5 100%)",
    icon: GraduationCap,
    label: "Educator Management OS",
    accent: "rgba(186,230,253,0.22)",
  },
  "developer-portfolio": {
    bg: "linear-gradient(135deg, #1e1b4b 0%, #581c87 55%, #0e7490 100%)",
    icon: Code2,
    label: "Full-Stack MERN CMS",
    accent: "rgba(221,214,254,0.2)",
  },
};

export const ProjectArtwork = ({ project }) => {
  const slug = project?.slug || "";
  const resolvedPrimary = resolveMediaUrl(project?.coverImage?.url || project?.image || project?.imageUrl);
  const bundledFallback = bundledBanners[slug] || "";

  const [imgSrc, setImgSrc] = useState(resolvedPrimary || bundledFallback);

  useEffect(() => {
    setImgSrc(resolvedPrimary || bundledFallback);
  }, [resolvedPrimary, bundledFallback]);

  const handleImgError = () => {
    if (imgSrc !== bundledFallback && bundledFallback) {
      setImgSrc(bundledFallback);
    } else {
      setImgSrc("");
    }
  };

  if (imgSrc) {
    return (
      <img
        src={imgSrc}
        alt={project?.title || "Project preview"}
        loading="lazy"
        onError={handleImgError}
        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
    );
  }

  const style = themes[slug] || themes["developer-portfolio"];
  const Icon = style.icon;

  return (
    <div
      className="relative flex h-full w-full items-center justify-between overflow-hidden px-5 py-4"
      style={{ background: style.bg }}
    >
      <div
        className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full blur-2xl"
        style={{ background: style.accent }}
      />
      <div className="relative z-10 min-w-0 pr-3">
        <span className="inline-block rounded-full bg-black/30 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white/90 backdrop-blur-md">
          {project?.category || "Full-Stack"}
        </span>
        <p className="mt-2 truncate font-display text-xl font-bold text-white drop-shadow-sm">
          {project?.title}
        </p>
        <p className="truncate text-[11px] text-white/80">{style.label}</p>
      </div>
      <div className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-white/15 shadow-lg backdrop-blur-md">
        <Icon className="h-7 w-7 text-white" />
      </div>
    </div>
  );
};
