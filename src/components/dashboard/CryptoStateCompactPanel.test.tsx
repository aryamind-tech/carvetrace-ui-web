import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import CryptoStateCompactPanel from "./CryptoStateCompactPanel";

function renderPanel(props: React.ComponentProps<typeof CryptoStateCompactPanel>) {
  return render(
    <BrowserRouter>
      <CryptoStateCompactPanel {...props} />
    </BrowserRouter>,
  );
}

describe("CryptoStateCompactPanel", () => {
  it("renders the three sub-cells with their headings", () => {
    renderPanel({
      data: {
        chainHead: { eventCount: 42, lastHlc: Date.now(), lastHash: "deadbeef" },
        latestAnchor: {
          anchorTimeHlc: Date.now(),
          btcBlockHeight: 800_000,
          tsaProvider: "OpenTimestamps:bitcoin",
          ageSeconds: 60,
        },
        integrity: { status: "PASS", eventsChecked: 42, lastCheckEpochMillis: Date.now() },
      },
    });
    expect(screen.getByText(/Chain head/i)).toBeInTheDocument();
    expect(screen.getByText(/Latest TSA anchor/i)).toBeInTheDocument();
    expect(screen.getByText(/Chain integrity/i)).toBeInTheDocument();
    // "42 events" appears twice (chain head label + integrity sub-label) — use getAllByText.
    expect(screen.getAllByText(/42 events/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Bitcoin block #800000/i)).toBeInTheDocument();
    expect(screen.getByText(/PASS/i)).toBeInTheDocument();
  });

  it("surfaces an empty-state when chain is empty", () => {
    renderPanel({
      data: {
        chainHead: { eventCount: 0, lastHlc: -1, lastHash: "" },
        latestAnchor: null,
        integrity: null,
      },
    });
    expect(screen.getByText(/Chain is empty/i)).toBeInTheDocument();
    expect(screen.getByText(/No anchors yet/i)).toBeInTheDocument();
    expect(screen.getByText(/Not run yet/i)).toBeInTheDocument();
  });
});
