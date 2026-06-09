/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: "#0a0e17",
          surface: "#111827",
          panel: "#151f32",
          border: "rgba(56, 189, 248, 0.12)",
          accent: "#22d3ee",
          muted: "#64748b",
          danger: "#f43f5e",
          warn: "#fbbf24",
          ok: "#34d399",
        },
      },
      fontFamily: {
        sans: ["JetBrains Mono", "ui-monospace", "system-ui", "sans-serif"],
        display: ["Orbitron", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 40px rgba(34, 211, 238, 0.08)",
        card: "0 4px 24px rgba(0, 0, 0, 0.45)",
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(rgba(34,211,238,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.03) 1px, transparent 1px)",
      },
    },
  },
  plugins: [],
};
