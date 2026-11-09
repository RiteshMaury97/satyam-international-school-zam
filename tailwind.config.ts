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
        orange: {
          50: "#FAF3F0", 100: "#F7CCAC", 200: "#F3B994", 300: "#EFA274",
          400: "#F48819", 500: "#E36005", 600: "#D43604", 700: "#B42E05",
          800: "#8A2A13", 900: "#252B4E", 950: "#131325"
        },
        slate: {
          50: "#FAF3F0", 100: "#FDF9F7", 200: "#E9AE94", 300: "#DB9369",
          400: "#9D9AA8", 500: "#77758A", 600: "#4F4E67", 700: "#252B4E",
          800: "#202542", 900: "#131325", 950: "#131325"
        },
        blue: {
          50: "#FAF3F0", 100: "#FDF9F7", 200: "#E9AE94", 300: "#DB9369",
          400: "#F48819", 500: "#E36005", 600: "#D43604", 700: "#252B4E",
          800: "#202542", 900: "#131325", 950: "#131325"
        },
        rose: {
          50: "#FAF3F0", 100: "#FDF9F7", 200: "#F7CCAC", 300: "#E9AE94",
          400: "#DB9369", 500: "#CE7653", 600: "#D43604", 700: "#B42E05",
          800: "#8A2A13", 900: "#252B4E", 950: "#131325"
        },
        primary: {
          DEFAULT: "var(--primary)",
          hover: "var(--primary-hover)",
          light: "var(--primary-light)"
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          dark: "var(--secondary-dark)"
        },
        link: {
          DEFAULT: "var(--link)",
          hover: "var(--link-hover)",
          active: "var(--link-active)",
          visited: "var(--link-visited)"
        },
        nav: {
          bg: "var(--nav-bg)",
          text: "var(--nav-text)",
          "hover-bg": "var(--nav-hover-bg)",
          "hover-text": "var(--nav-hover-text)",
          "active-text": "var(--nav-active-text)",
          indicator: "var(--nav-indicator)"
        },
        btn: {
          primary: "var(--btn-primary)",
          "primary-hover": "var(--btn-primary-hover)",
          "primary-active": "var(--btn-primary-active)"
        },
        card: {
          DEFAULT: "var(--card-bg)",
          hover: "var(--card-hover-bg)",
          border: "var(--card-border)",
          "hover-border": "var(--card-hover-border)",
          "active-border": "var(--card-active-border)"
        },
        input: {
          DEFAULT: "var(--input-bg)",
          border: "var(--input-border)",
          "hover-border": "var(--input-hover-border)",
          "focus-border": "var(--input-focus-border)",
          "focus-ring": "var(--input-focus-ring)"
        },
        brand: {
          deep: "var(--deep-twilight)", french: "var(--french-blue)", action: "var(--bright-teal-blue)",
          "action-alt": "var(--blue-green)", accent: "var(--turquoise-surf)", sky: "var(--sky-aqua)",
          frosted: "var(--frosted-blue)", "frosted-2": "var(--frosted-blue-2)", cyan: "var(--light-cyan)"
        },
        text: {
          heading: "var(--text-heading)", primary: "var(--text-primary)", secondary: "var(--text-secondary)",
          muted: "var(--text-muted)", disabled: "var(--text-disabled)", inverse: "var(--text-inverse)",
          link: "var(--text-link)", "link-hover": "var(--text-link-hover)", accent: "var(--text-accent)",
          "on-primary": "var(--text-on-primary)", "on-aqua": "var(--text-on-aqua)"
        },
        background: { primary: "var(--background-primary)", secondary: "var(--background-secondary)", tertiary: "var(--background-tertiary)" },
        surface: { primary: "var(--surface-primary)", secondary: "var(--surface-secondary)", accent: "var(--surface-accent)", hover: "var(--surface-hover)" },
        border: { DEFAULT: "var(--border-default)", strong: "var(--border-strong)" },
        status: {
          success: "var(--status-success)", "success-bg": "var(--status-success-bg)",
          warning: "var(--status-warning)", "warning-bg": "var(--status-warning-bg)",
          danger: "var(--status-danger)", "danger-bg": "var(--status-danger-bg)",
          info: "var(--status-info)", "info-bg": "var(--status-info-bg)", "disabled-bg": "var(--status-disabled-bg)"
        }
      },
      fontFamily: { heading: ["var(--font-heading)", "sans-serif"], body: ["var(--font-body)", "sans-serif"], hindi: ["var(--font-hindi)", "sans-serif"] },
      borderRadius: { card: "14px", control: "8px" },
      boxShadow: {
        sm: "0 1px 3px rgb(3 4 94 / 6%)",
        DEFAULT: "0 2px 8px rgb(3 4 94 / 4%)",
        md: "0 4px 12px rgb(3 4 94 / 8%)",
        lg: "0 10px 30px rgb(3 4 94 / 12%)"
      },
      transitionTimingFunction: {
        "school": "cubic-bezier(0.22, 1, 0.36, 1)"
      }
    }
  },
  plugins: []
};

export default config;
