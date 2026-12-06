import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#1E3A8A",
          50: "#EFF4FF",
          100: "#DBE6FE",
          200: "#BFD2FE",
          300: "#93B4FD",
          400: "#6090FA",
          500: "#3B6DF6",
          600: "#2553EB",
          700: "#1D40D8",
          800: "#1E3A8A",
          900: "#1E3A8A",
          950: "#172554",
        },
        brand: {
          blue: "#1E3A8A",
          emerald: "#10B981",
          sky: "#38BDF8",
        },
        canvas: "#F5F8FC",
        surface: "#FFFFFF",
        ink: "#172B4D",
        muted: "#64748B",
        line: "#E2E8F0",
        success: "#16A34A",
        warning: "#F59E0B",
        danger: "#DC2626",
      },
      fontFamily: {
        serif: ['"Times New Roman"', "Times", "Georgia", "serif"],
      },
      borderRadius: {
        xl: "14px",
        "2xl": "18px",
        "3xl": "24px",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15,23,42,.04), 0 8px 24px rgba(15,23,42,.05)",
        lift: "0 12px 32px rgba(18,60,112,.12)",
      },
      animation: {
        "fade-up": "fade-up 0.5s ease-out both",
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        float: "float 5s ease-in-out infinite",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
