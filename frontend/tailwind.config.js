/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#101114",
        charcoal: {
          950: "#101114",
          900: "#15161B",
          800: "#1B1D23",
          700: "#23252D",
          600: "#2C2E38",
        },
        surface: {
          base: "#101114",
          subtle: "#15161B",
          card: "#1B1D23",
        },
        ink: {
          primary: "#F5F5F7",
          secondary: "#A1A1AA",
        },
        brand: {
          DEFAULT: "#6366F1",
          accent: "#818CF8",
          highlight: "#A5B4FC",
        },
        accent: {
          purple: "#818CF8",
          violet: "#A5B4FC",
          blue: "#6366F1",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["Inter", "Space Grotesk", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      boxShadow: {
        glow: "0 10px 30px -12px rgba(99, 102, 241, 0.28)",
        card: "0 8px 28px -12px rgba(0, 0, 0, 0.45)",
      },
    },
  },
  plugins: [],
};
