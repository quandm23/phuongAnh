import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/layouts/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/providers/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/shared/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          hover: "hsl(var(--primary-hover))",
          active: "hsl(var(--primary-active))",
          soft: "hsl(var(--primary-soft))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
          hover: "hsl(var(--secondary-hover))",
          soft: "hsl(var(--secondary-soft))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
          soft: "hsl(var(--accent-soft))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
        },
        info: {
          DEFAULT: "hsl(var(--info))",
          foreground: "hsl(var(--info-foreground))",
        },
        overlay: "hsl(var(--overlay))",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
      },
      fontSize: {
        display: ["2.75rem", { lineHeight: "1.08", letterSpacing: "-0.03em", fontWeight: "750" }],
        h1: ["2.125rem", { lineHeight: "1.14", letterSpacing: "-0.025em", fontWeight: "750" }],
        h2: ["1.75rem", { lineHeight: "1.18", letterSpacing: "-0.02em", fontWeight: "700" }],
        h3: ["1.375rem", { lineHeight: "1.25", letterSpacing: "-0.015em", fontWeight: "650" }],
        h4: ["1.125rem", { lineHeight: "1.35", letterSpacing: "-0.01em", fontWeight: "650" }],
        "body-lg": ["0.9375rem", { lineHeight: "1.65" }],
        body: ["0.9375rem", { lineHeight: "1.62" }],
        "body-sm": ["0.8125rem", { lineHeight: "1.52" }],
        caption: ["0.75rem", { lineHeight: "1.45", letterSpacing: "0.01em", fontWeight: "600" }],
        eyebrow: ["0.6875rem", { lineHeight: "1.2", letterSpacing: "0.11em", fontWeight: "700" }],
      },
      borderRadius: {
        micro: "var(--radius-micro)",
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
        "2xl": "var(--radius-2xl)",
        "3xl": "var(--radius-3xl)",
        "4xl": "var(--radius-4xl)",
        hero: "var(--radius-hero)",
        "blob-a": "var(--radius-blob-a)",
        "blob-b": "var(--radius-blob-b)",
        "blob-c": "var(--radius-blob-c)",
        "blob-d": "var(--radius-blob-d)",
        "blob-e": "var(--radius-blob-e)",
      },
      letterSpacing: {
        eyebrow: "var(--tracking-eyebrow)",
        "eyebrow-wide": "var(--tracking-eyebrow-wide)",
        title: "var(--tracking-title)",
      },
      boxShadow: {
        xs: "var(--shadow-xs)",
        sm: "var(--shadow-sm)",
        md: "var(--shadow-md)",
        elevated: "var(--shadow-elevated)",
        card: "var(--shadow-card)",
        glow: "var(--shadow-glow)",
      },
      transitionTimingFunction: {
        premium: "var(--ease-premium)",
      },
      transitionDuration: {
        fast: "var(--duration-fast)",
        normal: "var(--duration-normal)",
        slow: "var(--duration-slow)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.96)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down var(--duration-normal) var(--ease-premium)",
        "accordion-up": "accordion-up var(--duration-normal) var(--ease-premium)",
        "fade-in": "fade-in var(--duration-slow) var(--ease-premium) forwards",
        shimmer: "shimmer 2s infinite",
        "slide-up": "slide-up var(--duration-slow) var(--ease-premium) forwards",
        "scale-in": "scale-in var(--duration-normal) var(--ease-premium) forwards",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
