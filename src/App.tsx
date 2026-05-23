import { Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import Dashboard from "@/pages/Dashboard";
import AiDecisions from "@/pages/AiDecisions";
import CoverageReport from "@/pages/CoverageReport";
import ReportsHistory from "@/pages/ReportsHistory";
import Decisions from "@/pages/Decisions";
import Events from "@/pages/Events";
import EventDetail from "@/pages/EventDetail";
import Verify from "@/pages/Verify";
import Reconcile from "@/pages/Reconcile";
import ReconcileResult from "@/pages/ReconcileResult";
import Reports from "@/pages/Reports";
import ProveEvent from "@/pages/ProveEvent";
import Anchoring from "@/pages/Anchoring";
import Settings from "@/pages/Settings";
import NotFound from "@/pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        {/* CARVETRACE.V04.REBRAND Phase 4 — new primary routes + v0.3 alias redirects. */}
        <Route path="ai-decisions" element={<AiDecisions />} />
        <Route path="ai-decisions/coverage-report" element={<CoverageReport />} />
        {/* v0.3 routes — client-side Navigate so bookmarked URLs keep working. Operator
            decision : client-side redirect is acceptable here ; HTTP API routes use active
            aliases with Deprecation headers instead (see AuditsController). */}
        <Route path="ai-compliance" element={<Navigate to="/ai-decisions" replace />} />
        <Route
          path="ai-compliance/audit"
          element={<Navigate to="/ai-decisions/coverage-report" replace />}
        />
        <Route path="decisions" element={<Decisions />} />
        <Route path="events" element={<Events />} />
        <Route path="reports/history" element={<ReportsHistory />} />
        <Route path="events/:hash" element={<EventDetail />} />
        <Route path="verify" element={<Verify />} />
        <Route path="reconcile" element={<Reconcile />} />
        <Route path="reconcile/:jobId" element={<ReconcileResult />} />
        <Route path="reports" element={<Reports />} />
        <Route path="prove-event" element={<ProveEvent />} />
        <Route path="anchoring" element={<Anchoring />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
