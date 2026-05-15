import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider, useCurrentUser, useCanPerform } from "./AuthContext";
import * as authApi from "@/api/auth";

function newClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: 0 },
    },
  });
}

function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={newClient()}>
      <AuthProvider>{children}</AuthProvider>
    </QueryClientProvider>
  );
}

function RoleProbe() {
  const u = useCurrentUser();
  return <div data-testid="role">{u.role}</div>;
}

function OpProbe({ op }: { op: string }) {
  const can = useCanPerform(op);
  return <div data-testid={`can-${op}`}>{can ? "yes" : "no"}</div>;
}

describe("AuthContext", () => {
  beforeEach(() => {
    vi.spyOn(authApi, "fetchCurrentUser").mockResolvedValue({
      username: "alice@example.com",
      role: "OPERATOR",
      groups: ["compliance-officers"],
      permittedOperations: [
        "view_events",
        "verify_file",
        "run_reconcile",
        "generate_report",
        "generate_spotlight",
      ],
    });
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches /auth/me on mount and exposes the role via useCurrentUser", async () => {
    render(
      <Wrapper>
        <RoleProbe />
      </Wrapper>,
    );
    await waitFor(() =>
      expect(screen.getByTestId("role")).toHaveTextContent("OPERATOR"),
    );
    expect(authApi.fetchCurrentUser).toHaveBeenCalledOnce();
  });

  it("useCanPerform returns true for permitted operations", async () => {
    render(
      <Wrapper>
        <OpProbe op="run_reconcile" />
        <OpProbe op="generate_report" />
      </Wrapper>,
    );
    await waitFor(() => {
      expect(screen.getByTestId("can-run_reconcile")).toHaveTextContent("yes");
      expect(screen.getByTestId("can-generate_report")).toHaveTextContent("yes");
    });
  });

  it("useCanPerform returns false for operations the user lacks", async () => {
    render(
      <Wrapper>
        <OpProbe op="trigger_manual_anchor" />
        <OpProbe op="view_actuator" />
      </Wrapper>,
    );
    await waitFor(() => {
      expect(screen.getByTestId("can-trigger_manual_anchor")).toHaveTextContent("no");
      expect(screen.getByTestId("can-view_actuator")).toHaveTextContent("no");
    });
  });

  it("renders an error message when /auth/me rejects", async () => {
    vi.spyOn(authApi, "fetchCurrentUser").mockRejectedValueOnce(
      new Error("network"),
    );
    render(
      <Wrapper>
        <RoleProbe />
      </Wrapper>,
    );
    await waitFor(() =>
      expect(screen.getByText(/Unable to load session/i)).toBeInTheDocument(),
    );
  });

  it("renders a loading state before /auth/me resolves", () => {
    vi.spyOn(authApi, "fetchCurrentUser").mockImplementation(
      () => new Promise(() => {}),
    );
    render(
      <Wrapper>
        <RoleProbe />
      </Wrapper>,
    );
    expect(screen.getByText(/Loading session/i)).toBeInTheDocument();
  });
});
