import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#4F8DFD",
        ink: "#1F2A44",
        muted: "#8A93A6",
      },
    },
  },
  plugins: [],
};
export default config;
