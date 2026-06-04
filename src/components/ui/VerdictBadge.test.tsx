import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import VerdictBadge from "./VerdictBadge";

/**
 * CARVETRACE.FORGEABILITY Phase U4 — VerdictBadge must :
 *   1. surface AUTHENTICATED vs HASH-ONLY scope qualifiers so a prospect reads what
 *      was actually verified (per-event signatures, or only chain hashes)
 *   2. tone PASS variants green (the IntegrityService emits "PASS (AUTHENTICATED)" /
 *      "PASS (HASH-ONLY)" since Phase A ; pre-U4 the literal-string match collapsed
 *      both to neutral)
 */
describe("VerdictBadge U4 fidelity", () => {
  it("PASS (AUTHENTICATED) → green + 'authenticated' qualifier", () => {
    const { container } = render(<VerdictBadge verdict="PASS (AUTHENTICATED)" />);
    expect(screen.getByText("VERIFIED")).toBeInTheDocument();
    expect(screen.getByText(/authenticated/i)).toBeInTheDocument();
    // tone : the wrapper span carries the emerald (green) class.
    const wrapper = container.querySelector("span");
    expect(wrapper?.className).toMatch(/emerald/);
  });

  it("PASS (HASH-ONLY) → green + 'hash-only' qualifier", () => {
    const { container } = render(<VerdictBadge verdict="PASS (HASH-ONLY)" />);
    expect(screen.getByText("VERIFIED")).toBeInTheDocument();
    expect(screen.getByText(/hash-only/i)).toBeInTheDocument();
    const wrapper = container.querySelector("span");
    expect(wrapper?.className).toMatch(/emerald/);
  });

  it("FAIL → red, no qualifier", () => {
    const { container } = render(<VerdictBadge verdict="FAILED" />);
    expect(screen.getByText("FAILED")).toBeInTheDocument();
    expect(screen.queryByText(/authenticated/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/hash-only/i)).not.toBeInTheDocument();
    const wrapper = container.querySelector("span");
    expect(wrapper?.className).toMatch(/rose/);
  });

  it("VERIFIED (bare) → green, no qualifier (for the report-verify flow)", () => {
    render(<VerdictBadge verdict="VERIFIED" />);
    expect(screen.getByText("VERIFIED")).toBeInTheDocument();
    expect(screen.queryByText(/authenticated/i)).not.toBeInTheDocument();
  });
});
