import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: [
          "var(--font-geist-mono)",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Consolas",
          "monospace",
        ],
      },
      fontWeight: {
        regular: "425",
        medium: "525",
        semibold: "650",
      },
      fontSize: {
        display: ["28px", { lineHeight: "normal", fontWeight: "525" }],
        "title-md": ["20px", { lineHeight: "26px", fontWeight: "525" }],
        "title-sm": ["17px", { lineHeight: "22px", fontWeight: "650" }],
        body: ["15px", { lineHeight: "24px", letterSpacing: "0.0027em" }],
        chrome: ["14px", { lineHeight: "20px", letterSpacing: "0.0071em" }],
        section: ["13px", { lineHeight: "16px", letterSpacing: "0.0077em", fontWeight: "650" }],
        hint: ["12px", { lineHeight: "16px", letterSpacing: "0.01em" }],
      },
      colors: {
        canvas: "var(--canvas)",
        pane: "var(--pane)",
        ink: "var(--ink)",
        "accent-blue": "var(--accent-blue)",
        "accent-raspberry": "var(--accent-raspberry)",
        "accent-ember": "var(--accent-ember)",
        "accent-green": "var(--accent-green)",
        "accent-violet": "var(--accent-violet)",
      },
      borderRadius: {
        sm: "6px",
        md: "8px",
        control: "10px",
        lg: "12px",
        panel: "16px",
        island: "22px",
        pill: "9999px",
      },
      boxShadow: {
        raised: "var(--elevation-raised)",
        menu: "var(--elevation-menu)",
        modal: "var(--elevation-modal)",
      },
      transitionDuration: {
        fast: "120ms",
        base: "180ms",
        slow: "320ms",
        spring: "400ms",
      },
      transitionTimingFunction: {
        standard: "cubic-bezier(0.2, 0, 0, 1)",
        spring: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
};

export default config;
