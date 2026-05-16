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

// v0.2.3 — auth-aware error handling.
// 401 → reverse-proxy session expired ; redirect to sign-in.
// 403 → authenticated but role insufficient ; surface a toast.
//
// AUDIT.FIX G.1 : the toast text is built from the structured RFC 7807
// extension fields (requiredRole + currentRole) rather than the server's
// `detail` text, so localization and formatting live entirely on the
// frontend. The `detail` field remains a generic fallback for 403 cases
// that don't carry the structured fields (and for non-auth 403s).
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const data = error?.response?.data as
      | { detail?: string; requiredRole?: string; currentRole?: string }
      | undefined;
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
      toast.error(formatForbiddenMessage(data));
    }
    return Promise.reject(error);
  },
);

/**
 * Build the 403 toast text. Prefers structured RFC 7807 fields ;
 * falls back to the server's `detail` text ; finally to a generic
 * message if neither is present.
 */
export function formatForbiddenMessage(data?: {
  detail?: string;
  requiredRole?: string;
  currentRole?: string;
}): string {
  if (data?.requiredRole && data?.currentRole) {
    return `This action requires the ${data.requiredRole} role. Your role is ${data.currentRole}.`;
  }
  if (data?.detail) return data.detail;
  return "You don't have permission to perform this action.";
}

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
