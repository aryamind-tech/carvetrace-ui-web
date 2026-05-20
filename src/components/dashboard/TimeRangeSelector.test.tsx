import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import TimeRangeSelector, { presetWindow } from "./TimeRangeSelector";

describe("TimeRangeSelector", () => {
  it("renders the 4 presets and marks the active one", () => {
    render(<TimeRangeSelector value="7d" onChange={() => {}} />);
    expect(screen.getByText("24h")).toBeInTheDocument();
    expect(screen.getByText("7d")).toBeInTheDocument();
    expect(screen.getByText("30d")).toBeInTheDocument();
    expect(screen.getByText("90d")).toBeInTheDocument();
    expect(screen.getByText("7d")).toHaveAttribute("aria-pressed", "true");
  });

  it("calls onChange with the clicked preset key", () => {
    const onChange = vi.fn();
    render(<TimeRangeSelector value="7d" onChange={onChange} />);
    fireEvent.click(screen.getByText("30d"));
    expect(onChange).toHaveBeenCalledWith("30d");
  });
});

describe("presetWindow", () => {
  it("returns a 30-day window ending now by default", () => {
    const before = Date.now();
    const { fromHlc, toHlc } = presetWindow("30d");
    const after = Date.now();
    expect(toHlc).toBeGreaterThanOrEqual(before);
    expect(toHlc).toBeLessThanOrEqual(after);
    // 30 days * 24h * 3600s * 1000ms
    expect(toHlc - fromHlc).toBeCloseTo(30 * 24 * 3_600_000, -3);
  });
});
