import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import RiskIndicatorTable from "./RiskIndicatorTable";

function renderTable(props: React.ComponentProps<typeof RiskIndicatorTable>) {
  return render(
    <BrowserRouter>
      <RiskIndicatorTable {...props} />
    </BrowserRouter>,
  );
}

describe("RiskIndicatorTable", () => {
  it("renders the empty-state copy when no indicators", () => {
    renderTable({ data: { fromHlc: 0, toHlc: 1, indicators: [] } });
    expect(screen.getByText(/No risk indicators in this window/i)).toBeInTheDocument();
  });

  it("renders each indicator with its count and clickable sample hashes", () => {
    renderTable({
      data: {
        fromHlc: 0,
        toHlc: 1,
        indicators: [
          {
            type: "decisions_without_oversight",
            count: 3,
            sampleEventHashes: ["a".repeat(64), "b".repeat(64)],
          },
        ],
      },
    });
    expect(screen.getByText(/Decisions without oversight/i)).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    const link = screen.getAllByRole("link")[0];
    expect(link).toHaveAttribute("href", "/events/" + "a".repeat(64));
  });
});
