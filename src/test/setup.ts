import "@testing-library/jest-dom/vitest";

// CARVETRACE.V04.BUSINESS_DASHBOARD Phase 3b — recharts uses ResizeObserver
// internally (via ResponsiveContainer) which JSDOM doesn't ship. Polyfill with
// a noop class so the dashboard widgets render without throwing in vitest.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
}
