import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      spacing: {
        "25": "2px",
        "50": "4px",
        "75": "8px",
        "100": "12px",
        "200": "16px",
        "300": "24px",
        "400": "32px",
        "500": "40px",
        "600": "48px",
        "700": "64px",
        "800": "80px",
        "900": "96px"
      },
      colors: {
        brand: {
          primary: "var(--brand-primary)",
          secondary: "var(--brand-secondary)"
        },
        surface: "var(--surface)",
        foreground: "var(--foreground)",
        muted: "var(--muted)"
      },
      transitionTimingFunction: {
        "school": "cubic-bezier(0.22, 1, 0.36, 1)"
      }
    }
  },
  plugins: []
};

export default config;
