import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ShieldCheck,
  ListChecks,
  FileText,
  History as HistoryIcon,
  Anchor,
  Settings as SettingsIcon,
} from "lucide-react";
import clsx from "clsx";
import pkg from "../../../package.json";

interface NavItem {
  to: string;
  label: string;
  Icon: typeof LayoutDashboard;
  end?: boolean;
  /** CARVETRACE.UI.COLOR_DENSITY_TYPOGRAPHY — semantic colour for the
   * icon (`text-icon-*`). Icon keeps this colour whether active or not,
   * so the section is recognisable by its glyph even when not selected. */
  iconClass: string;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

/**
 * CARVETRACE.UI.GRADIENT_AND_CLEANUP — sidebar trimmed for v0.3 strategy.
 *
 * Verify and Prove event REMOVED from the sidebar. Their routes
 * remain accessible by direct URL ; Verify is reached via the
 * "Verify external file" Quick Action on the AI Compliance hub (tighter
 * narrative — Verify is an AI Decision Evidence platform, not a generic admin
 * function). Prove event is a CLI-only forensic path.
 */
const GROUPS: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { to: "/", label: "Dashboard", Icon: LayoutDashboard, end: true, iconClass: "text-icon-neutral" },
      { to: "/ai-decisions", label: "AI Decisions", Icon: ShieldCheck, iconClass: "text-icon-brand" },
    ],
  },
  {
    label: "Evidence",
    items: [
      { to: "/events", label: "Events", Icon: ListChecks, iconClass: "text-icon-info" },
      { to: "/reports", label: "Reports", Icon: FileText, iconClass: "text-icon-neutral" },
      { to: "/reports/history", label: "Reports history", Icon: HistoryIcon, iconClass: "text-icon-neutral" },
    ],
  },
  {
    label: "Infrastructure",
    items: [{ to: "/anchoring", label: "Timestamping", Icon: Anchor, iconClass: "text-icon-archive" }],
  },
  {
    label: "Admin",
    items: [{ to: "/settings", label: "Settings", Icon: SettingsIcon, iconClass: "text-icon-neutral" }],
  },
];

export default function Sidebar() {
  return (
    <aside className="flex w-60 flex-shrink-0 flex-col border-r border-edge-subtle/80 bg-gradient-to-b from-white to-zinc-50/80 px-3 py-5">
      {/* Logo + wordmark */}
      <div className="mb-6 flex items-center gap-2.5 px-2">
        <img src="/favicon.svg" alt="" width={26} height={26} />
        <div className="flex flex-col leading-tight">
          <span className="font-display text-base tracking-tight text-ink-primary">
            <span className="font-normal">Carve</span><span className="font-semibold">Trace</span>
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider-uppercase text-ink-tertiary">
            v{pkg.version}
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto">
        {GROUPS.map((group) => (
          <div key={group.label}>
            <p className="mb-1.5 px-2 font-mono text-[10px] font-semibold uppercase tracking-wider-uppercase text-ink-tertiary">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map(({ to, label, Icon, end, iconClass }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    clsx(
                      "group relative flex items-center gap-2.5 rounded-md px-2 py-1.5 text-body-sm transition-all duration-150",
                      isActive
                        ? "bg-brand-50 font-semibold text-brand-700"
                        : "font-medium text-ink-secondary hover:bg-surface-sunken hover:text-ink-primary",
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-1 left-0 w-0.5 rounded-r-full bg-brand-600"
                        />
                      )}
                      <Icon
                        size={16}
                        className={clsx(
                          iconClass,
                          "transition-colors duration-150 group-hover:brightness-110",
                        )}
                      />
                      {label}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer : server status + identity */}
      <div className="mt-4 border-t border-edge-subtle px-2 pt-4">
        <div className="flex items-center gap-2 text-ink-secondary">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-brand-600"
          />
          <span className="font-mono text-[11px] uppercase tracking-wider-uppercase">
            Connected
          </span>
        </div>
        <div className="mt-2">
          <span className="font-mono text-[10px] uppercase tracking-wider-uppercase text-ink-tertiary">
            local-dev · ADMIN
          </span>
        </div>
      </div>
    </aside>
  );
}
