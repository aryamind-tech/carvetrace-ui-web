import axios from "axios";

// Axios instance pointing at the embedded Spring Boot server. In dev mode the
// Vite proxy forwards /api → http://localhost:8080 (see vite.config.ts).
// In production (single-JAR mode) the SPA is served from the same host:port,
// so a relative baseURL just works.
export const api = axios.create({
  baseURL: "/api/v1",
  timeout: 30_000,
  headers: { Accept: "application/json" },
});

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
}

export function isProblemDetail(value: unknown): value is ProblemDetail {
  return (
    typeof value === "object" &&
    value !== null &&
    ("title" in value || "detail" in value || "status" in value)
  );
}
