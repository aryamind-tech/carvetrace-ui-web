import { describe, it, expect } from "vitest";
import { formatForbiddenMessage } from "./client";

describe("formatForbiddenMessage", () => {
  it("builds a role-specific message from structured RFC 7807 fields", () => {
    const msg = formatForbiddenMessage({
      detail: "Insufficient permissions for this operation.",
      requiredRole: "OPERATOR",
      currentRole: "VIEWER",
    });
    expect(msg).toBe("This action requires the OPERATOR role. Your role is VIEWER.");
  });

  it("falls back to the detail text when only detail is present", () => {
    const msg = formatForbiddenMessage({ detail: "Custom server message" });
    expect(msg).toBe("Custom server message");
  });

  it("falls back to a generic message when both detail and fields are absent", () => {
    expect(formatForbiddenMessage({})).toBe(
      "You don't have permission to perform this action.",
    );
    expect(formatForbiddenMessage(undefined)).toBe(
      "You don't have permission to perform this action.",
    );
  });

  it("uses structured fields even when detail is also present", () => {
    // Backend now sends a generic detail + structured fields ; the frontend
    // formats the user-facing message itself.
    const msg = formatForbiddenMessage({
      detail: "Insufficient permissions for this operation.",
      requiredRole: "ADMIN",
      currentRole: "OPERATOR",
    });
    expect(msg).toContain("ADMIN");
    expect(msg).toContain("OPERATOR");
    expect(msg).not.toContain("Insufficient permissions for this operation.");
  });
});
