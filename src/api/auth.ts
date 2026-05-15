import { get } from "./client";

export type Role = "NONE" | "VIEWER" | "OPERATOR" | "ADMIN";

export interface CurrentUser {
  username: string;
  role: Role;
  groups: string[];
  permittedOperations: string[];
}

/** Fetches the authenticated user's role + permitted operations. */
export function fetchCurrentUser(): Promise<CurrentUser> {
  return get<CurrentUser>("/auth/me");
}
