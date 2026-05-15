import axios from "axios";
import { toast } from "@/components/ui/Toaster";

// Axios instance pointing at the embedded Spring Boot server. In dev mode the
// Vite proxy forwards /api → http://localhost:8080 (see vite.config.ts).
// In production (single-JAR mode) the SPA is served from the same host:port,
// so a relative baseURL just works.
export const api = axios.create({
  baseURL: "/api/v1",
  timeout: 30_000,
  headers: { Accept: "application/json" },
});

// v0.2.3 — auth-aware error handling. 401 means the reverse-proxy session
// expired (or the operator forgot to deploy a proxy) ; we redirect to the
// oauth2-proxy sign-in page that customers configure at /oauth2/sign_in.
// 403 means the proxy authenticated us but our role can't perform this
// operation ; we surface a toast carrying the server's RFC 7807 detail so
// the user sees the same wording in the API and the UI.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const detail = error?.response?.data?.detail;
    if (status === 401) {
      // The proxy typically intercepts before the request reaches the
      // backend ; this branch fires when the SPA bypasses the proxy
      // somehow (e.g., session cookie expired). Redirect back to login,
      // preserving the current URL so the user lands where they were.
      const here = window.location.pathname + window.location.search;
      window.location.href = "/oauth2/sign_in?rd=" + encodeURIComponent(here);
      return Promise.reject(error);
    }
    if (status === 403) {
      toast.error(detail ?? "You don't have permission to perform this action.");
    }
    return Promise.reject(error);
  },
);

// Convenience wrappers for typed responses.
export async function get<T>(path: string, params?: Record<string, unknown>): Promise<T> {
  const r = await api.get<T>(path, { params });
  return r.data;
}

export async function post<T, B = unknown>(path: string, body?: B): Promise<T> {
  const r = await api.post<T>(path, body);
  return r.data;
}

// RFC 7807 problem-detail shape returned by GlobalExceptionHandler.
export interface ProblemDetail {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  requiredRole?: string;
  currentRole?: string;
}

export function isProblemDetail(value: unknown): value is ProblemDetail {
  return (
    typeof value === "object" &&
    value !== null &&
    ("title" in value || "detail" in value || "status" in value)
  );
}
