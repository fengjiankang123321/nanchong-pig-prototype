import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#15803d",
          soft: "#dcfce7",
          deep: "#14532d",
        },
        ink: "#1f2937",
        muted: "#64748b",
        line: "#e2e8f0",
        page: "#f5f7f6",
        money: "#dc2626",
      },
      minHeight: {
        touch: "44px",
      },
      maxWidth: {
        mobile: "430px",
      },
    },
  },
  plugins: [],
};

export default config;
