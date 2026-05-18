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
        // CARVETRACE.UI.COLOR_DENSITY_TYPOGRAPHY — semantic icon tokens.
        // Apply via `text-icon-*` on Lucide icons. Saturation deliberately
        // tuned to the 500/600 scale so the result reads "premium" not
        // "rainbow". Repeat each colour by semantic meaning across the app
        // — never randomise.
        icon: {
          bitcoin: "#f59e0b",  // amber-500 — Bitcoin / external anchoring
          crypto: "#7c3aed",   // violet-600 — signing / attestation / cryptography
          brand: "#16a34a",    // green-600 — AI compliance / shield
          info: "#3b82f6",     // blue-500 — events / data / inputs
          archive: "#6366f1",  // indigo-500 — archive / retention / fingerprint
          neutral: "#71717a",  // zinc-500 — settings / non-semantic chrome
          success: "#16a34a",  // green-600 (= brand)
          warning: "#f59e0b",  // amber-500 (= bitcoin)
          danger: "#dc2626",   // red-600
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
      // CARVETRACE.UI.COLOR_DENSITY_TYPOGRAPHY — explicit hierarchy tokens.
      // Six body sizes + four title sizes give every page a visible
      // hierarchy without "everything looks the same" syndrome. Line-heights
      // stay generous (1.5-1.6 ratio) — density compression must not break
      // readability.
      fontSize: {
        eyebrow: ["11px", { lineHeight: "14px", letterSpacing: "0.08em" }],
        caption: ["12px", { lineHeight: "16px" }],
        "body-sm": ["13px", { lineHeight: "20px" }],
        body: ["14px", { lineHeight: "22px" }],
        "body-lg": ["15px", { lineHeight: "24px" }],
        "title-card": ["15px", { lineHeight: "22px", letterSpacing: "-0.01em" }],
        "title-section": ["18px", { lineHeight: "26px", letterSpacing: "-0.015em" }],
        "title-page": ["28px", { lineHeight: "36px", letterSpacing: "-0.025em" }],
        "title-display": ["32px", { lineHeight: "40px", letterSpacing: "-0.03em" }],
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "6px",
        md: "6px",
        lg: "8px",
        xl: "12px",
      },
      boxShadow: {
        // CARVETRACE.UI.PREMIUM_POLISH — depth system (Phase 3).
        // CARVETRACE.UI.DEPTH_AND_FINISH — `card-elevated` strengthened with a
        // third tight inner-edge shadow so status cards on AI Compliance read
        // as the page's primary visual anchor.
        "card-default":
          "0 1px 2px rgb(24 24 27 / 0.04), 0 1px 1px rgb(24 24 27 / 0.02)",
        "card-hover":
          "0 4px 6px -1px rgb(24 24 27 / 0.05), 0 2px 4px -2px rgb(24 24 27 / 0.03)",
        "card-elevated":
          "0 4px 6px -1px rgb(24 24 27 / 0.05), 0 2px 4px -2px rgb(24 24 27 / 0.03), 0 1px 2px rgb(24 24 27 / 0.04)",
      },
      backgroundImage: {
        // CARVETRACE.UI.DEPTH_AND_FINISH — three-axis ambient mesh.
        // Top-left : emerald (brand) ; top-right : indigo (calm) ;
        // bottom-centre : amber (Bitcoin). Opacities deliberately
        // 0.020-0.035 — the mesh must be felt, not seen. If a reviewer
        // can identify the colours as distinct zones, decrease by half.
        "app-bg": `
          radial-gradient(at 0% 0%, rgba(16, 185, 129, 0.035) 0px, transparent 50%),
          radial-gradient(at 100% 0%, rgba(99, 102, 241, 0.025) 0px, transparent 55%),
          radial-gradient(at 50% 100%, rgba(245, 158, 11, 0.020) 0px, transparent 50%),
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
