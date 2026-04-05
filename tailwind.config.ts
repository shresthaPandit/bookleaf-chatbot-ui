import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50:  "#f0f7f3",
          100: "#d9ece2",
          200: "#b2d9c5",
          300: "#7fbfa3",
          400: "#4d9f7d",
          500: "#2e7d5e",
          600: "#1C4D36",
          700: "#163d2b",
          800: "#112e21",
          900: "#0C2218",
          950: "#071510",
        },
        gold: {
          50:  "#fdf8ec",
          100: "#f9edca",
          200: "#f2d78f",
          300: "#ebbf51",
          400: "#C9A237",
          500: "#a8852a",
          600: "#856820",
          700: "#634e18",
          800: "#413311",
          900: "#201a09",
        },
        cream: {
          50:  "#FDFAF4",
          100: "#F7F2E8",
          200: "#EDE5D2",
          300: "#DDD2B8",
          400: "#C9BA9A",
          500: "#B5A27C",
        },
      },
      fontFamily: {
        cormorant: ["var(--font-cormorant)", "Georgia", "serif"],
        lato: ["var(--font-lato)", "system-ui", "sans-serif"],
      },
      animation: {
        "fade-up": "fadeUp 0.5s ease forwards",
        "fade-in": "fadeIn 0.3s ease forwards",
        "pulse-dot": "pulseDot 1.4s ease-in-out infinite",
        "shimmer": "shimmer 2s linear infinite",
      },
      keyframes: {
        fadeUp: {
          "0%":   { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        pulseDot: {
          "0%, 80%, 100%": { transform: "scale(0.6)", opacity: "0.4" },
          "40%":           { transform: "scale(1.0)", opacity: "1" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
