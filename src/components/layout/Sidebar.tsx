import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  List,
  FileCheck,
  GitCompare,
  FileText,
  Search,
  Clock,
  Settings as SettingsIcon,
  ShieldCheck,
} from "lucide-react";
import clsx from "clsx";

interface NavItem {
  to: string;
  label: string;
  Icon: typeof LayoutDashboard;
  end?: boolean;
}

const NAV: NavItem[] = [
  { to: "/", label: "Dashboard", Icon: LayoutDashboard, end: true },
  { to: "/ai-compliance", label: "AI compliance", Icon: ShieldCheck },
  { to: "/ai-compliance/audit", label: "Run Article 12 audit", Icon: ShieldCheck },
  { to: "/events", label: "Events", Icon: List },
  { to: "/reports", label: "Reports", Icon: FileText },
  { to: "/reports/history", label: "Reports history", Icon: FileText },
  { to: "/anchoring", label: "TSA anchoring", Icon: Clock },
  { to: "/verify", label: "Verify", Icon: FileCheck },
  { to: "/reconcile", label: "Reconcile", Icon: GitCompare },
  { to: "/prove-event", label: "Prove event", Icon: Search },
  { to: "/settings", label: "Settings", Icon: SettingsIcon },
];

export default function Sidebar() {
  return (
    <aside className="flex w-56 flex-shrink-0 flex-col border-r border-slate-200 bg-white px-3 py-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-6 flex items-center gap-2 px-2">
        <img src="/favicon.svg" alt="" width={22} height={22} />
        <span className="font-semibold tracking-tight">CarveTrace</span>
      </div>
      <nav className="flex-1 space-y-0.5">
        {NAV.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              clsx(
                "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-accent-50 text-accent-700 dark:bg-accent/15 dark:text-accent-100"
                  : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
              )
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto px-2 text-xs text-slate-500 dark:text-slate-500">
        CarveTrace v0.2.2
      </div>
    </aside>
  );
}
