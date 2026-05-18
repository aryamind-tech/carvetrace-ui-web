/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Brand-aligned accent — emerald family matches the CarveTrace logo
        // green. Swapped from blue at the v0.3 polish pass so buttons / focus
        // rings / links read as the product, not generic enterprise dashboards.
        accent: {
          DEFAULT: "#059669",
          50: "#ECFDF5",
          100: "#D1FAE5",
          500: "#10B981",
          600: "#059669",
          700: "#047857",
          900: "#064E3B",
        },
        verdict: {
          verified: "#059669",
          warning: "#D97706",
          failed: "#DC2626",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          "sans-serif",
        ],
        mono: [
          "ui-monospace",
          '"SF Mono"',
          "Menlo",
          "monospace",
        ],
      },
    },
  },
  plugins: [],
};
