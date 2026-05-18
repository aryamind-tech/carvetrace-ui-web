import { Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import Dashboard from "@/pages/Dashboard";
import AiCompliance from "@/pages/AiCompliance";
import Article12Audit from "@/pages/Article12Audit";
import ReportsHistory from "@/pages/ReportsHistory";
import Events from "@/pages/Events";
import EventDetail from "@/pages/EventDetail";
import Verify from "@/pages/Verify";
import Reconcile from "@/pages/Reconcile";
import ReconcileResult from "@/pages/ReconcileResult";
import Reports from "@/pages/Reports";
import ProveEvent from "@/pages/ProveEvent";
import Anchoring from "@/pages/Anchoring";
import Settings from "@/pages/Settings";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="ai-compliance" element={<AiCompliance />} />
        <Route path="ai-compliance/audit" element={<Article12Audit />} />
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
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
