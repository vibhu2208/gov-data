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
        navy: "#101F40",
        terracotta: "#A6533C",
        ivory: "#F4F6FA",
        charcoal: "#243044",
        mist: "#E8EDF5",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "var(--font-hi)", "system-ui", "sans-serif"],
        display: ["var(--font-sans)", "var(--font-hi)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16, 31, 64, 0.05), 0 10px 28px rgba(16, 31, 64, 0.06)",
        lift: "0 8px 24px rgba(16, 31, 64, 0.12)",
        header: "0 8px 24px rgba(16, 31, 64, 0.08)",
      },
      maxWidth: {
        site: "72rem",
      },
    },
  },
  plugins: [],
};
export default config;
