import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ShieldCheck,
  ListChecks,
  FileText,
  History as HistoryIcon,
  Anchor,
  FileCheck,
  GitCompare,
  Search,
  Settings as SettingsIcon,
} from "lucide-react";
import clsx from "clsx";
import pkg from "../../../package.json";

interface NavItem {
  to: string;
  label: string;
  Icon: typeof LayoutDashboard;
  end?: boolean;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

/**
 * CARVETRACE.UI.PREMIUM_POLISH Phase 5 — sidebar with grouping.
 *
 * Groups : OVERVIEW (Dashboard, AI compliance), EVIDENCE (Events,
 * Reports, Reports history), INFRASTRUCTURE (TSA anchoring), ADMIN
 * (Verify, Reconcile, Prove event, Settings).
 *
 * Per Phase 5 spec : "Run Article 12 audit" entry removed — it's a
 * Quick Action on the AI Compliance hub, not a top-level nav.
 */
const GROUPS: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { to: "/", label: "Dashboard", Icon: LayoutDashboard, end: true },
      { to: "/ai-compliance", label: "AI compliance", Icon: ShieldCheck },
    ],
  },
  {
    label: "Evidence",
    items: [
      { to: "/events", label: "Events", Icon: ListChecks },
      { to: "/reports", label: "Reports", Icon: FileText },
      { to: "/reports/history", label: "Reports history", Icon: HistoryIcon },
    ],
  },
  {
    label: "Infrastructure",
    items: [{ to: "/anchoring", label: "TSA anchoring", Icon: Anchor }],
  },
  {
    label: "Admin",
    items: [
      { to: "/verify", label: "Verify", Icon: FileCheck },
      { to: "/reconcile", label: "Reconcile", Icon: GitCompare },
      { to: "/prove-event", label: "Prove event", Icon: Search },
      { to: "/settings", label: "Settings", Icon: SettingsIcon },
    ],
  },
];

export default function Sidebar() {
  return (
    <aside className="flex w-60 flex-shrink-0 flex-col border-r border-border-subtle bg-bg-raised px-3 py-5">
      {/* Logo + wordmark */}
      <div className="mb-6 flex items-center gap-2.5 px-2">
        <img src="/favicon.svg" alt="" width={26} height={26} />
        <div className="flex flex-col leading-tight">
          <span className="font-display text-base font-semibold tracking-tight text-text-primary">
            CarveTrace
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider-uppercase text-text-tertiary">
            v{pkg.version}
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto">
        {GROUPS.map((group) => (
          <div key={group.label}>
            <p className="mb-1.5 px-2 font-mono text-[10px] font-semibold uppercase tracking-wider-uppercase text-text-tertiary">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map(({ to, label, Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    clsx(
                      "group relative flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-all duration-150",
                      isActive
                        ? "bg-brand-50 font-semibold text-brand-700"
                        : "font-medium text-text-secondary hover:bg-bg-sunken hover:text-text-primary",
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
                          isActive ? "text-brand-600" : "text-text-tertiary",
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
      <div className="mt-4 border-t border-border-subtle px-2 pt-4">
        <div className="flex items-center gap-2 text-text-secondary">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-brand-600"
          />
          <span className="font-mono text-[11px] uppercase tracking-wider-uppercase">
            Connected
          </span>
        </div>
        <div className="mt-2">
          <span className="font-mono text-[10px] uppercase tracking-wider-uppercase text-text-tertiary">
            local-dev · ADMIN
          </span>
        </div>
      </div>
    </aside>
  );
}
