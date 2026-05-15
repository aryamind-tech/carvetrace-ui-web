import { ShieldAlert } from "lucide-react";
import { useCurrentUser } from "@/contexts/AuthContext";
import Card from "./Card";

interface InsufficientPermissionsProps {
  requiredRole: "VIEWER" | "OPERATOR" | "ADMIN";
  operation?: string;
}

/**
 * Shown when the user lands on a page their role can't access. Mirrors
 * the 403 RFC 7807 message the backend would have returned for an API
 * call — backend remains the source of truth, this is UX only.
 */
export function InsufficientPermissions({
  requiredRole,
  operation,
}: InsufficientPermissionsProps) {
  const user = useCurrentUser();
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
            Your current role is <strong>{user.role}</strong>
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
