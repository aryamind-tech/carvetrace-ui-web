import { describe, it, expect, afterEach } from "vitest";
import { formatForbiddenMessage, getSignInUrl, setSignInUrl } from "./client";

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

describe("signInUrl (AUDIT.FIX G.2)", () => {
  afterEach(() => {
    // Reset to default after each test so we don't leak state.
    setSignInUrl(null);
  });

  it("falls back to /oauth2/sign_in by default", () => {
    expect(getSignInUrl()).toBe("/oauth2/sign_in");
  });

  it("returns the configured URL after setSignInUrl is called", () => {
    setSignInUrl("/authelia/");
    expect(getSignInUrl()).toBe("/authelia/");
  });

  it("treats null / empty / undefined as a reset to the default", () => {
    setSignInUrl("/authelia/");
    expect(getSignInUrl()).toBe("/authelia/");
    setSignInUrl(null);
    expect(getSignInUrl()).toBe("/oauth2/sign_in");
    setSignInUrl("/custom/");
    setSignInUrl("");
    expect(getSignInUrl()).toBe("/oauth2/sign_in");
    setSignInUrl("/custom/");
    setSignInUrl(undefined);
    expect(getSignInUrl()).toBe("/oauth2/sign_in");
  });

  it("supports absolute URLs (external IdP login pages)", () => {
    setSignInUrl("https://idp.example.com/login");
    expect(getSignInUrl()).toBe("https://idp.example.com/login");
  });
});
