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
