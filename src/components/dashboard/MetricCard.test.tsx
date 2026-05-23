import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import MetricCard from "./MetricCard";

function renderCard(props: React.ComponentProps<typeof MetricCard>) {
  return render(
    <BrowserRouter>
      <MetricCard {...props} />
    </BrowserRouter>,
  );
}

describe("MetricCard", () => {
  it("renders value, label and sub-label", () => {
    renderCard({ label: "AI decisions", value: "42", subLabel: "in the last 7d" });
    expect(screen.getByText(/AI decisions/i)).toBeInTheDocument();
    expect(screen.getByText("42")).toBeInTheDocument();
    expect(screen.getByText(/in the last 7d/i)).toBeInTheDocument();
  });

  it("hides sub-label and value when loading", () => {
    renderCard({ label: "AI decisions", value: "42", subLabel: "x", loading: true });
    expect(screen.queryByText("42")).toBeNull();
    expect(screen.queryByText("x")).toBeNull();
    // Skeleton placeholder carries an aria-label for screen readers.
    expect(screen.getByLabelText(/Loading AI decisions/i)).toBeInTheDocument();
  });

  it("surfaces server-unreachable on error", () => {
    renderCard({ label: "X", value: "0", error: true });
    expect(screen.getByText(/Server unreachable/i)).toBeInTheDocument();
  });

  it("renders drill link when drillTo is set", () => {
    renderCard({
      label: "X",
      value: "42",
      drillTo: "/events",
      drillLabel: "Browse events",
    });
    const link = screen.getByRole("link", { name: /Browse events/i });
    expect(link).toHaveAttribute("href", "/events");
  });
});
