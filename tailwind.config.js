/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./content/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    screens: {
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
    },
    extend: {
      colors: {
        obsidian: "#04060B",
        abyss: "#04060B",
        graphite: "#0A0E17",
        surface: "#0A0E17",
        hairline: "rgba(148, 163, 184, 0.14)",
        cyan: {
          DEFAULT: "#22D3EE",
          glow: "rgba(34, 211, 238, 0.32)",
        },
        violet: {
          DEFAULT: "#8B5CF6",
          glow: "rgba(139, 92, 246, 0.32)",
        },
        lime: {
          DEFAULT: "#A3E635",
          glow: "rgba(163, 230, 53, 0.32)",
        },
        amber: {
          DEFAULT: "#F59E0B",
          glow: "rgba(245, 158, 11, 0.32)",
        },
      },
      fontFamily: {
        display: ["var(--font-syne)", "var(--font-space-grotesk)", "sans-serif"],
        editorial: ["var(--font-space-grotesk)", "var(--font-inter)", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      spacing: {
        section: "var(--space-section)",
        hud: "var(--space-hud)",
      },
      borderRadius: {
        arch: "var(--radius-arch)",
      },
      boxShadow: {
        obsidian: "var(--shadow-obsidian)",
        glass: "var(--shadow-glass-overlay)",
        "cyan-glow": "0 0 28px rgba(34, 211, 238, 0.24)",
        "lime-glow": "0 0 28px rgba(163, 230, 53, 0.24)",
        "amber-glow": "0 0 24px rgba(245, 158, 11, 0.22)",
      },
      transitionTimingFunction: {
        editorial: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      zIndex: {
        canvas: "0",
        "bg-type": "2",
        content: "10",
        hud: "40",
        grain: "70",
        modal: "90",
        loader: "100",
        cursor: "110",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "packet-drop": "packetDrop 2.2s cubic-bezier(0.65, 0, 0.35, 1) infinite",
        blink: "blink 1.1s step-end infinite",
      },
      keyframes: {
        packetDrop: {
          "0%": { transform: "translateY(0%)", opacity: "0" },
          "20%": { opacity: "1" },
          "80%": { opacity: "1" },
          "100%": { transform: "translateY(340%)", opacity: "0" },
        },
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
      },
    },
  },
  plugins: [],
};
