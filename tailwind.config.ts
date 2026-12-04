import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}", "./src/app/**/*.{ts,tsx}"],
  darkMode: ["class", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#0e2a47", 800: "#16406b" },
        mist: "#dce9f6",
        ink: "#14273d",
        violet: { DEFAULT: "#6d5ba8", soft: "#e7e2f4" },
      },
    },
  },
  plugins: [],
};
export default config;
