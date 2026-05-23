import { Link, useLocation } from "react-router-dom";
import { Compass } from "lucide-react";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";

/**
 * Catch-all 404 page. Replaces the prior silent {@code Navigate to="/"} which made bookmarked
 * obsolete URLs feel like the dashboard "ate" them. Surfaces the requested path so the operator
 * can spot a typo or stale link.
 */
export default function NotFound() {
  const { pathname } = useLocation();
  return (
    <div className="space-y-6">
      <PageHeader title="Page not found" subtitle={`No route matches ${pathname}`} />
      <Card>
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-50">
            <Compass size={20} className="text-amber-700" strokeWidth={1.5} aria-hidden />
          </div>
          <div className="space-y-3 text-body-sm text-ink-secondary">
            <p>
              The path <code className="code-chip">{pathname}</code> does not correspond to any
              page in this CarveTrace UI build. The route may have been renamed in a recent
              version, or the link you followed may be stale.
            </p>
            <p>Common starting points :</p>
            <ul className="ml-5 list-disc space-y-1">
              <li>
                <Link to="/" className="text-accent hover:underline">
                  Dashboard
                </Link>{" "}
                — operational metrics + chain head.
              </li>
              <li>
                <Link to="/events" className="text-accent hover:underline">
                  Events
                </Link>{" "}
                — full chain history.
              </li>
              <li>
                <Link to="/ai-decisions" className="text-accent hover:underline">
                  AI Compliance
                </Link>{" "}
                — Article 12 obligation hub.
              </li>
              <li>
                <Link to="/settings" className="text-accent hover:underline">
                  Settings
                </Link>{" "}
                — runtime configuration + build provenance.
              </li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
