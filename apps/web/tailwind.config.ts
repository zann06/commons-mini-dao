import type { Config } from "tailwindcss";

/**
 * "Technical print" theme.
 *
 * The palette is warm paper plus graphite ink with a single bottle-green accent.
 * Everything else is a tint of those three so the UI reads like a printed
 * specification sheet rather than a screen. Status colours are deliberately
 * earthy — saturated red/green would look like an error toast on paper.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        background: "#F4F1E9",
        surface: "#FBFAF6",
        elevated: "#EFEBE0",
        border: "#CFC9B8",
        ink: {
          DEFAULT: "#262622",
          soft: "#3A3934",
        },
        text: {
          primary: "#262622",
          secondary: "#6C6A61",
        },
        primary: {
          DEFAULT: "#185C3D",
          hover: "#0F4129",
        },
        success: "#1F6B4A",
        warning: "#8A6118",
        danger: "#A33B32",
      },
      fontFamily: {
        // Headings are editorial and tight, like the reference's Inter display.
        display: ["var(--font-inter)", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
        // Handwritten annotations: section labels, arrows, margin notes.
        hand: ["var(--font-caveat)", "Segoe Print", "Bradley Hand", "cursive"],
        // Kept only for the wordmark so the brand does not lose its identity.
        brand: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        // Near-square corners: a printed card is cut, not moulded.
        sm: "2px",
        DEFAULT: "2px",
        md: "3px",
        lg: "4px",
        xl: "5px",
        "2xl": "6px",
        "3xl": "8px",
        card: "4px",
      },
      boxShadow: {
        // Hard offset blocks, never soft blur.
        panel: "4px 4px 0 0 rgba(38,38,34,0.10)",
        ink: "3px 3px 0 0 rgba(38,38,34,0.85)",
        lift: "6px 6px 0 0 rgba(38,38,34,0.14)",
      },
      backgroundImage: {
        hatch:
          "repeating-linear-gradient(-45deg, rgba(38,38,34,0.34) 0 1.2px, transparent 1.2px 6px)",
        "hatch-soft":
          "repeating-linear-gradient(-45deg, rgba(38,38,34,0.18) 0 1.2px, transparent 1.2px 7px)",
        grid: "linear-gradient(rgba(24,92,61,0.075) 1px, transparent 1px), linear-gradient(90deg, rgba(24,92,61,0.075) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "28px 28px",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
        "draw-in": {
          "0%": { strokeDashoffset: "1" },
          "100%": { strokeDashoffset: "0" },
        },
      },
      animation: {
        "fade-up": "fade-up 500ms cubic-bezier(0.22, 1, 0.36, 1) both",
        shimmer: "shimmer 1.8s linear infinite",
        "pulse-soft": "pulse-soft 2.4s ease-in-out infinite",
        "draw-in": "draw-in 900ms 350ms cubic-bezier(0.55, 0.1, 0.3, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;
