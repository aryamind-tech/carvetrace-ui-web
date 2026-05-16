import { ShieldAlert } from "lucide-react";
import { useCurrentUser } from "@/contexts/AuthContext";
import Card from "./Card";

interface InsufficientPermissionsProps {
  requiredRole: "VIEWER" | "OPERATOR" | "ADMIN";
  operation?: string;
  /**
   * Optional override for the role displayed as "your current role". Defaults
   * to the role from useCurrentUser. v0.2.3 AUDIT.FIX G.1 : a caller rendering
   * this component in response to a 403 RFC 7807 payload can pass the
   * `currentRole` extension field directly, so the displayed role matches
   * what the backend evaluated at the moment of the denial.
   */
  currentRole?: string;
}

/**
 * Shown when the user lands on a page their role can't access. Mirrors
 * the 403 RFC 7807 message the backend would have returned for an API
 * call — backend remains the source of truth, this is UX only.
 */
export function InsufficientPermissions({
  requiredRole,
  operation,
  currentRole,
}: InsufficientPermissionsProps) {
  const user = useCurrentUser();
  const displayedRole = currentRole ?? user.role;
  return (
    <Card title="Insufficient permissions">
      <div className="flex items-start gap-3 text-sm">
        <ShieldAlert className="mt-0.5 shrink-0 text-amber-600" size={18} />
        <div className="space-y-2 text-slate-700 dark:text-slate-300">
          <p>
            {operation ? (
              <>
                The action <code className="font-mono">{operation}</code> requires the{" "}
                <strong>{requiredRole}</strong> role.
              </>
            ) : (
              <>
                This page requires the <strong>{requiredRole}</strong> role.
              </>
            )}
          </p>
          <p>
            Your current role is <strong>{displayedRole}</strong>
            {user.username && (
              <>
                {" "}
                (<span className="font-mono">{user.username}</span>)
              </>
            )}
            .
          </p>
          <p className="text-slate-500 dark:text-slate-400">
            Contact your CarveTrace administrator to request access.
          </p>
        </div>
      </div>
    </Card>
  );
}
