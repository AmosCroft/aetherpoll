import type { Config } from "tailwindcss";
import { designTokens } from "./design-tokens";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: designTokens.colors.light.primary,
          dark: designTokens.colors.dark.primary,
        },
        secondary: {
          DEFAULT: designTokens.colors.light.secondary,
          dark: designTokens.colors.dark.secondary,
        },
        accent: {
          DEFAULT: designTokens.colors.light.accent,
          dark: designTokens.colors.dark.accent,
        },
        surface: {
          DEFAULT: designTokens.colors.light.surface,
          alt: designTokens.colors.light.surfaceAlt,
          dark: designTokens.colors.dark.surface,
          'dark-alt': designTokens.colors.dark.surfaceAlt,
        },
      },
      fontFamily: {
        sans: designTokens.typography.fontFamily.sans,
        mono: designTokens.typography.fontFamily.mono,
      },
      fontSize: designTokens.typography.sizes,
      borderRadius: designTokens.borderRadius,
      boxShadow: {
        ...designTokens.shadows,
        glass: designTokens.glass.background,
      },
      backdropBlur: {
        glass: designTokens.glass.blur,
      },
      transitionDuration: {
        DEFAULT: designTokens.transitions.duration.normal,
      },
      transitionTimingFunction: {
        DEFAULT: designTokens.transitions.easing.easeInOut,
      },
    },
  },
  plugins: [],
};

export default config;

