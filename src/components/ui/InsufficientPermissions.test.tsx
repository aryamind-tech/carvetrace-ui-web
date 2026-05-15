import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { InsufficientPermissions } from "./InsufficientPermissions";
import * as authCtx from "@/contexts/AuthContext";

describe("InsufficientPermissions", () => {
  it("names the required role and the current role", () => {
    vi.spyOn(authCtx, "useCurrentUser").mockReturnValue({
      username: "viewer@example.com",
      role: "VIEWER",
      groups: [],
      permittedOperations: ["view_events"],
    });

    render(<InsufficientPermissions requiredRole="OPERATOR" operation="run_reconcile" />);
    expect(screen.getByText(/OPERATOR/)).toBeInTheDocument();
    expect(screen.getByText(/VIEWER/)).toBeInTheDocument();
    expect(screen.getByText(/run_reconcile/)).toBeInTheDocument();
    expect(screen.getByText(/viewer@example.com/)).toBeInTheDocument();
  });

  it("falls back to a generic message when no operation is supplied", () => {
    vi.spyOn(authCtx, "useCurrentUser").mockReturnValue({
      username: "v",
      role: "VIEWER",
      groups: [],
      permittedOperations: [],
    });

    render(<InsufficientPermissions requiredRole="ADMIN" />);
    expect(screen.getByText(/requires the/i)).toBeInTheDocument();
    expect(screen.getByText(/ADMIN/)).toBeInTheDocument();
  });
});
