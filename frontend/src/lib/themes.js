export const THEME_STORAGE_KEY = "portfolio_theme_preference_v3";

export const GRADIENT_DIRECTIONS = [
  { value: "135deg", label: "Diagonal ↘" },
  { value: "to right", label: "Horizontal →" },
  { value: "to bottom", label: "Vertical ↓" },
  { value: "45deg", label: "Diagonal ↗" },
];

export const DEFAULT_THEME = {
  mode: "dark",
  preset: "code-nagendra",
  primaryColor: "#7c3aed",
  secondaryColor: "#38bdf8",
  accentColor: "#c084fc",
  gradientStart: "#7c3aed",
  gradientEnd: "#3b82f6",
  gradientDirection: "135deg",
  gradientIntensity: 0.22,
  backgroundColor: "#06061a",
  cardBackground: "#0d0d26",
  borderColor: "#26264a",
};

export const LIGHT_THEME_SURFACES = {
  backgroundColor: "#f8fafc",
  cardBackground: "#ffffff",
  borderColor: "#e2e8f0",
};

export const DARK_THEME_SURFACES = {
  backgroundColor: "#06061a",
  cardBackground: "#0d0d26",
  borderColor: "#26264a",
};

export const THEME_PRESETS = [
  {
    id: "code-nagendra",
    name: "Violet + Sky",
    primaryColor: "#7c3aed",
    secondaryColor: "#38bdf8",
    accentColor: "#c084fc",
    gradientStart: "#7c3aed",
    gradientEnd: "#3b82f6",
  },
  {
    id: "indigo",
    name: "Indigo Minimal",
    primaryColor: "#6366f1",
    secondaryColor: "#818cf8",
    accentColor: "#a5b4fc",
    gradientStart: "#6366f1",
    gradientEnd: "#818cf8",
  },
  {
    id: "violet-pink",
    name: "Violet + Pink",
    primaryColor: "#9333ea",
    secondaryColor: "#ec4899",
    accentColor: "#e879f9",
    gradientStart: "#9333ea",
    gradientEnd: "#ec4899",
  },
  {
    id: "cyan-blue",
    name: "Cyan + Blue",
    primaryColor: "#06b6d4",
    secondaryColor: "#3b82f6",
    accentColor: "#67e8f9",
    gradientStart: "#06b6d4",
    gradientEnd: "#3b82f6",
  },
  {
    id: "emerald-teal",
    name: "Emerald + Teal",
    primaryColor: "#10b981",
    secondaryColor: "#14b8a6",
    accentColor: "#6ee7b7",
    gradientStart: "#10b981",
    gradientEnd: "#14b8a6",
  },
  {
    id: "amber-rose",
    name: "Amber + Rose",
    primaryColor: "#f59e0b",
    secondaryColor: "#f43f5e",
    accentColor: "#fcd34d",
    gradientStart: "#f59e0b",
    gradientEnd: "#f43f5e",
  },
  {
    id: "sky-indigo",
    name: "Sky + Indigo",
    primaryColor: "#0284c7",
    secondaryColor: "#6366f1",
    accentColor: "#7dd3fc",
    gradientStart: "#0284c7",
    gradientEnd: "#6366f1",
  },
  {
    id: "custom",
    name: "Custom",
    primaryColor: "#7c3aed",
    secondaryColor: "#38bdf8",
    accentColor: "#c084fc",
    gradientStart: "#7c3aed",
    gradientEnd: "#38bdf8",
  },
];

const hexToRgb = (hex) => {
  const clean = String(hex || "").replace("#", "");
  if (clean.length === 3) {
    return `${parseInt(clean[0] + clean[0], 16)}, ${parseInt(clean[1] + clean[1], 16)}, ${parseInt(clean[2] + clean[2], 16)}`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if ([r, g, b].every((n) => !Number.isNaN(n))) return `${r}, ${g}, ${b}`;
  }
  return "124, 58, 237";
};

export const applyThemeToDocument = (themeInput = {}) => {
  if (typeof document === "undefined") return;
  const theme = { ...DEFAULT_THEME, ...themeInput };
  const mode = theme.mode === "light" ? "light" : "dark";
  const root = document.documentElement;
  const pRgb = hexToRgb(theme.primaryColor);
  const sRgb = hexToRgb(theme.secondaryColor);
  const intensity = Math.min(0.4, Math.max(0, Number(theme.gradientIntensity ?? 0.22)));

  root.setAttribute("data-theme", mode);
  root.style.setProperty("--primary-color", theme.primaryColor);
  root.style.setProperty("--secondary-color", theme.secondaryColor);
  root.style.setProperty("--accent-color", theme.accentColor || theme.primaryColor);
  root.style.setProperty("--gradient-start", theme.gradientStart || theme.primaryColor);
  root.style.setProperty("--gradient-end", theme.gradientEnd || theme.secondaryColor);
  root.style.setProperty("--gradient-dir", theme.gradientDirection || "135deg");
  root.style.setProperty("--gradient-intensity", String(intensity));

  if (mode === "light") {
    root.style.setProperty("--background-color", "#f8fafc");
    root.style.setProperty("--secondary-background", "#f1f5f9");
    root.style.setProperty("--card-background", "#ffffff");
    root.style.setProperty("--surface-bg", "rgba(255, 255, 255, 0.92)");
    root.style.setProperty("--border-color", "rgba(15, 23, 42, 0.1)");
    root.style.setProperty("--text-primary", "#0f172a");
    root.style.setProperty("--text-secondary", "#475569");
  } else {
    root.style.setProperty("--background-color", theme.backgroundColor || "#06061a");
    root.style.setProperty("--secondary-background", "#0a0a24");
    root.style.setProperty("--card-background", theme.cardBackground || "#0d0d26");
    root.style.setProperty("--surface-bg", "linear-gradient(145deg, rgba(16, 16, 44, 0.88), rgba(10, 10, 30, 0.92))");
    root.style.setProperty("--border-color", "rgba(148, 163, 184, 0.16)");
    root.style.setProperty("--text-primary", "#f8fafc");
    root.style.setProperty("--text-secondary", "#cbd5e1");
  }

  root.style.setProperty("--primary-rgb", pRgb);
  root.style.setProperty("--secondary-rgb", sRgb);
  root.style.setProperty(
    "--theme-gradient",
    `linear-gradient(${theme.gradientDirection || "135deg"}, ${theme.gradientStart || theme.primaryColor}, ${theme.gradientEnd || theme.secondaryColor})`
  );
  root.style.setProperty(
    "--name-gradient",
    `linear-gradient(90deg, ${theme.secondaryColor}, ${theme.primaryColor}, ${theme.accentColor || theme.secondaryColor})`
  );
  root.style.setProperty("--primary-glow", `rgba(${pRgb}, 0.36)`);
  root.style.setProperty("--primary-soft", `rgba(${pRgb}, 0.14)`);
  root.style.setProperty("--primary-border", `rgba(${pRgb}, 0.42)`);
};
