import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface Breadcrumb {
  label: string;
  href?: string;
}

interface Props {
  title: string;
  subtitle?: ReactNode;
  breadcrumbs?: Breadcrumb[];
  actions?: ReactNode;
}

/**
 * CARVETRACE.UI.PREMIUM_POLISH Phase 8 — page header shared component.
 *
 * Consistent header across all pages : breadcrumb (optional) +
 * display-weight title + secondary subtitle + right-aligned actions.
 */
export default function PageHeader({
  title,
  subtitle,
  breadcrumbs,
  actions,
}: Props) {
  return (
    <header className="mb-6 flex items-end justify-between gap-6">
      <div className="space-y-1.5">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider-uppercase text-text-tertiary"
          >
            {breadcrumbs.map((c, i) => (
              <span key={i} className="flex items-center gap-1.5">
                {c.href ? (
                  <Link to={c.href} className="hover:text-text-secondary">
                    {c.label}
                  </Link>
                ) : (
                  <span>{c.label}</span>
                )}
                {i < breadcrumbs.length - 1 && (
                  <span className="text-border-strong">›</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <h1 className="font-display text-3xl font-semibold tracking-tighter-2 text-text-primary">
          {title}
        </h1>
        {subtitle && (
          <p className="max-w-2xl text-sm leading-relaxed text-text-secondary">
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}
