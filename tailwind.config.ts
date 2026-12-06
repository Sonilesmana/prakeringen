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
          DEFAULT: "#123C70",
          50: "#F2F6FB",
          100: "#E4ECF6",
          200: "#C9D9ED",
          300: "#9CB9DC",
          400: "#6792C4",
          500: "#3F6FA8",
          600: "#2C5488",
          700: "#24446E",
          800: "#1C3657",
          900: "#123C70",
          950: "#0B2647",
        },
        brand: {
          blue: "#2563EB",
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
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
