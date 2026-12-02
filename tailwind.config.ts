import type { Config } from "tailwindcss"

// One face for the whole site. Times New Roman is installed on macOS and
// Windows; Tinos is metric-compatible and covers everything else.
const serif = ['"Times New Roman"', "Tinos", "Times", "serif"]

const config: Config = {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        serif,
        sans: serif,
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      colors: {
        // Theme-aware roles. See app/globals.css.
        page: "rgb(var(--page) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        body: "rgb(var(--body) / <alpha-value>)",
        meta: "rgb(var(--meta) / <alpha-value>)",
        hair: "rgb(var(--hair) / <alpha-value>)",
        accent: "rgb(var(--accent) / <alpha-value>)",
        ember: "rgb(var(--ember) / <alpha-value>)",
      },
    },
  },
} satisfies Config

export default config
