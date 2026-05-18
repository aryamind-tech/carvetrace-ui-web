/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // ============================================================
        // CARVETRACE.UI.PREMIUM_POLISH — design tokens
        // Reference targets : Datadog APM, Linear, Stripe Dashboard.
        // ============================================================

        // App background + surfaces. NB: namespace is `surface` (not `bg`) to
        // avoid collision with Tailwind's `bg-` utility prefix in @apply context.
        surface: {
          base: "#fafafa",     // zinc-50
          raised: "#ffffff",   // pure white for cards on surface-base
          sunken: "#f4f4f5",   // zinc-100
          overlay: "#27272a",  // zinc-800 for modals/popovers
        },
        // Text. NB: namespace is `ink` (not `text`) to avoid collision with
        // Tailwind's `text-` utility prefix in @apply context.
        ink: {
          primary: "#18181b",   // zinc-900
          secondary: "#52525b", // zinc-600
          tertiary: "#a1a1aa",  // zinc-400
          inverse: "#fafafa",   // zinc-50 for dark surfaces
        },
        // Border. NB: namespace is `edge` (not `border`) to avoid collision
        // with Tailwind's `border-` utility prefix in @apply context.
        edge: {
          subtle: "#e4e4e7",  // zinc-200
          DEFAULT: "#d4d4d8", // zinc-300
          strong: "#71717a",  // zinc-500
        },
        // Brand (emerald — kept, slightly recalibrated)
        brand: {
          50: "#f0fdf4",
          100: "#dcfce7",
          600: "#16a34a",
          700: "#15803d",
          900: "#14532d",
        },
        // Semantic — used by StatusBadge + status icons.
        // GAP retuned 2026-05-18 (GRADIENT_AND_CLEANUP) : bg moved from
        // amber-100 (#fef3c7) to amber-50 (#fffbeb) for a softer surface ;
        // ring on the StatusBadge picks up the contrast.
        semantic: {
          "covered-bg": "#d1fae5",
          "covered-fg": "#065f46",
          "gap-bg": "#fffbeb",
          "gap-fg": "#92400e",
          "pending-bg": "#dbeafe",
          "pending-fg": "#1e40af",
          "failed-bg": "#fee2e2",
          "failed-fg": "#991b1b",
          "verified-bg": "#ede9fe",
          "verified-fg": "#5b21b6",
        },
        // Legacy v0.2 aliases — kept compile-clean while pages migrate
        // to brand / semantic tokens. Do not extend ; use brand-* instead.
        accent: {
          DEFAULT: "#16a34a",
          50: "#f0fdf4",
          100: "#dcfce7",
          500: "#22c55e",
          600: "#16a34a",
          700: "#15803d",
          900: "#14532d",
        },
        verdict: {
          verified: "#5b21b6",
          warning: "#92400e",
          failed: "#991b1b",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          "sans-serif",
        ],
        display: [
          "Inter",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        mono: [
          '"JetBrains Mono"',
          "ui-monospace",
          '"SF Mono"',
          "Menlo",
          "monospace",
        ],
      },
      letterSpacing: {
        "tighter-2": "-0.04em",        // display headings
        tighter: "-0.025em",           // h2 / strong titles
        "wider-uppercase": "0.08em",   // ALL CAPS labels
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "6px",
        md: "6px",
        lg: "8px",
        xl: "12px",
      },
      boxShadow: {
        // CARVETRACE.UI.PREMIUM_POLISH — depth system (Phase 3)
        "card-default":
          "0 1px 2px rgb(24 24 27 / 0.04), 0 1px 1px rgb(24 24 27 / 0.02)",
        "card-hover":
          "0 4px 6px rgb(24 24 27 / 0.05), 0 2px 4px rgb(24 24 27 / 0.03)",
        "card-elevated":
          "0 4px 6px -1px rgb(24 24 27 / 0.05), 0 2px 4px -2px rgb(24 24 27 / 0.03)",
      },
      backgroundImage: {
        // CARVETRACE.UI.GRADIENT_AND_CLEANUP — subtle mesh + card gradients.
        // Reference targets : Datadog APM, Linear, Vercel. Three radial
        // brand-green tints + a diagonal zinc base, layered. Static, no
        // animation. All colours respect the emerald brand palette.
        "app-bg": `
          radial-gradient(at 0% 0%, rgba(16, 185, 129, 0.04) 0px, transparent 50%),
          radial-gradient(at 100% 0%, rgba(34, 197, 94, 0.03) 0px, transparent 50%),
          radial-gradient(at 50% 100%, rgba(132, 204, 22, 0.02) 0px, transparent 50%),
          linear-gradient(135deg, #fafafa 0%, #f4f4f5 50%, #fafafa 100%)
        `,
        // Standard card : near-white top, subtle zinc tint at bottom.
        "card-default": "linear-gradient(180deg, #ffffff 0%, #fafafa 100%)",
        // Elevated card (status cards on AI Compliance hub) : whiter, even subtler.
        "card-elevated":
          "linear-gradient(180deg, #ffffff 0%, rgba(250, 250, 250, 0.5) 100%)",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "shimmer": {
          "0%": { backgroundPosition: "-200px 0" },
          "100%": { backgroundPosition: "calc(200px + 100%) 0" },
        },
      },
      animation: {
        "fade-in": "fade-in 200ms ease-out both",
        "shimmer": "shimmer 1.4s linear infinite",
      },
    },
  },
  plugins: [],
};
