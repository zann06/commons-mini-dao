import type { Config } from "tailwindcss";

/**
 * "Civic broadsheet" theme.
 *
 * Warm paper, graphite ink, bottle-green for decisions, and a blue-pencil accent for
 * editorial structure. The language is a printed citizen's sheet — mastheads, folios,
 * rubber stamps, ballot stubs — rather than a generic dashboard.
 *
 * Status colours are deliberately earthy: saturated red/green would read like an error
 * toast on paper. The extra `highlight` is a turmeric marker wash, never body text.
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
        // Blue pencil: editorial labels, links, registration marks.
        civic: {
          DEFAULT: "#24426E",
          soft: "#3E5F8C",
        },
        // Turmeric highlighter, used behind a word or as a hard offset shadow.
        highlight: "#E8C56A",
        success: "#1F6B4A",
        warning: "#8A6118",
        danger: "#A33B32",
      },
      fontFamily: {
        // Broadsheet display: geometric, tight, and unmistakably not a SaaS dashboard.
        display: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
        // Handwritten annotations: marginalia and arrows only.
        hand: ["var(--font-caveat)", "Segoe Print", "Bradley Hand", "cursive"],
        // Kept for the wordmark so the brand does not lose its identity.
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
        ticker: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "stamp-press": {
          "0%": { opacity: "0", transform: "scale(1.35) rotate(-8deg)" },
          "60%": { opacity: "1", transform: "scale(0.97) rotate(-2.5deg)" },
          "100%": { opacity: "0.92", transform: "scale(1) rotate(-2.5deg)" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        "seal-spin": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        "fade-up": "fade-up 500ms cubic-bezier(0.22, 1, 0.36, 1) both",
        shimmer: "shimmer 1.8s linear infinite",
        "pulse-soft": "pulse-soft 2.4s ease-in-out infinite",
        "draw-in": "draw-in 900ms 350ms cubic-bezier(0.55, 0.1, 0.3, 1) both",
        ticker: "ticker 46s linear infinite",
        "stamp-press": "stamp-press 320ms cubic-bezier(0.2, 0.8, 0.2, 1) both",
        "float-slow": "float-slow 8s ease-in-out infinite",
        "seal-spin": "seal-spin 52s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
