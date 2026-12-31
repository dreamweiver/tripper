import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        teal: {
          50: "#effaf3",
          100: "#d9f3e3",
          200: "#b5e6c9",
          300: "#86d3a6",
          400: "#5fc58c",
          500: "#47b678",
          600: "#2f9a60",
          700: "#237a4b",
          800: "#1d613e",
          900: "#184f35",
          DEFAULT: "hsl(var(--accent-teal))",
          foreground: "hsl(var(--accent-teal-foreground))",
          muted: "hsl(var(--accent-teal-muted))",
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
