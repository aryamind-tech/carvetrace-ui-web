import { get } from "./client";

export type Role = "NONE" | "VIEWER" | "OPERATOR" | "ADMIN";

export interface CurrentUser {
  username: string;
  role: Role;
  groups: string[];
  permittedOperations: string[];
  /**
   * URL the SPA redirects to when an API call returns 401. Backend-controlled
   * via carvetrace.auth.sign-in-url (default /oauth2/sign_in). v0.2.3
   * AUDIT.FIX G.2 — lets non-oauth2-proxy deployments point users at the
   * right login endpoint.
   */
  signInUrl?: string;
}

/** Fetches the authenticated user's role + permitted operations + sign-in URL. */
export function fetchCurrentUser(): Promise<CurrentUser> {
  return get<CurrentUser>("/auth/me");
}
