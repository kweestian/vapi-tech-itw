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
        // Vapi-inspired color palette
        primary: {
          50: "#f0fdfa",
          100: "#ccfbf1",
          200: "#99f6e4",
          300: "#5eead4",
          400: "#2dd4bf",
          500: "#62F6B6", // Primary brand color
          600: "#0d9488",
          700: "#0f766e",
          800: "#115e59",
          900: "#134e4a",
          950: "#042f2e",
        },
        accent: {
          50: "#faf5ff",
          100: "#f3e8ff",
          200: "#e9d5ff",
          300: "#d8b4fe",
          400: "#c084fc",
          500: "#a855f7", // Accent purple
          600: "#9333ea",
          700: "#7e22ce",
          800: "#6b21a8",
          900: "#581c87",
          950: "#3b0764",
        },
        background: {
          DEFAULT: "#0a0a0f",
          light: "#111118",
          lighter: "#1a1a24",
        },
        foreground: {
          DEFAULT: "#ffffff",
          muted: "#a1a1aa",
          dim: "#71717a",
        },
      },
      backgroundImage: {
        "gradient-primary": "linear-gradient(135deg, #62F6B6 0%, #a855f7 100%)",
        "gradient-dark": "linear-gradient(135deg, #0a0a0f 0%, #1a1a24 100%)",
      },
    },
  },
  plugins: [],
};

export default config;

