import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchCurrentUser, type CurrentUser } from "@/api/auth";
import { setSignInUrl } from "@/api/client";

const AuthContext = createContext<CurrentUser | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

/**
 * Fetches /api/v1/auth/me on mount and exposes the result via React context.
 * The 5-minute staleTime keeps the SPA snappy while still picking up role
 * changes within a reasonable window. 401 / 403 handling lives in the
 * axios interceptor in api/client.ts so this provider doesn't have to
 * encode redirect logic.
 *
 * v0.2.3 AUDIT.FIX G.2 : after a successful fetch the operator-configured
 * sign-in URL is stored in the client module so subsequent 401s redirect
 * to the right login endpoint regardless of which proxy stack is in front.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["currentUser"],
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  useEffect(() => {
    if (data?.signInUrl) setSignInUrl(data.signInUrl);
  }, [data?.signInUrl]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center text-sm text-slate-500">
        Loading session…
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex h-screen items-center justify-center text-sm text-rose-600">
        Unable to load session. Check your authentication proxy configuration.
      </div>
    );
  }

  return <AuthContext.Provider value={data}>{children}</AuthContext.Provider>;
}

/** Returns the current user. Components rendered under AuthProvider always get a value. */
export function useCurrentUser(): CurrentUser {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useCurrentUser must be called within an AuthProvider");
  }
  return ctx;
}

/** Quick role-aware check. Operations are stable strings emitted by the server. */
export function useCanPerform(operation: string): boolean {
  const user = useContext(AuthContext);
  return user?.permittedOperations.includes(operation) ?? false;
}
