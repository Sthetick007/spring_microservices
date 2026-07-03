/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        midnight: "#101427",
        panel: "#ffffff",
        ink: "#0f172a",
        muted: "#64748b",
        marigold: "#f59e0b",
        route: "#10b981",
        alert: "#ef4444",
        brand: "#2563eb",
        skysoft: "#eff6ff",
        mintsoft: "#ecfdf5",
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      boxShadow: {
        glow: "0 24px 70px rgba(15, 23, 42, 0.12)",
        soft: "0 12px 30px rgba(15, 23, 42, 0.08)",
      },
      keyframes: {
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseRing: {
          "0%": { transform: "scale(0.9)", opacity: "0.55" },
          "70%, 100%": { transform: "scale(1.45)", opacity: "0" },
        },
        floatCar: {
          "0%, 100%": { transform: "translateX(0)" },
          "50%": { transform: "translateX(18px)" },
        },
      },
      animation: {
        "slide-up": "slide-up 420ms ease-out both",
        "pulse-ring": "pulseRing 1.8s ease-out infinite",
        "float-car": "floatCar 2.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
