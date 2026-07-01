import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        champagne: {
          50: "#f7f3f1",
          100: "#eef2f5",
          200: "#d8e2ec",
          300: "#b8c8d8",
          400: "#8193a5",
          500: "#566270",
          600: "#27354a"
        },
        roseveil: "#b8c8d8",
        sageveil: "#8193a5",
        ivory: "#f7f3f1"
      },
      boxShadow: {
        glow: "0 0 48px rgba(184, 200, 216, 0.36)"
      }
    }
  },
  plugins: []
};

export default config;
