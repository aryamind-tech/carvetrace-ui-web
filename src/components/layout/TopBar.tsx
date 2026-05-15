import { useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { get } from "@/api/client";

interface HealthDto {
  status: "UP" | "DOWN";
}

function useServerHealth() {
  return useQuery({
    queryKey: ["health"],
    queryFn: () => get<HealthDto>("/../actuator/health"),
    refetchInterval: 30_000,
    retry: 1,
  });
}

export default function TopBar() {
  const { pathname } = useLocation();
  const { data, isError } = useServerHealth();
  const healthy = !isError && data?.status === "UP";
  const crumb = pathname === "/" ? "Dashboard" : pathname.slice(1).split("/")[0];

  return (
    <header className="flex h-12 items-center justify-between border-b border-slate-200 bg-white px-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="text-sm text-slate-500 dark:text-slate-400">
        <span className="capitalize">{crumb}</span>
      </div>
      <div className="flex items-center gap-2 text-xs">
        {healthy ? (
          <>
            <CheckCircle2 size={14} className="text-emerald-600" />
            <span className="text-slate-600 dark:text-slate-400">Server connected</span>
          </>
        ) : (
          <>
            <AlertCircle size={14} className="text-rose-600" />
            <span className="text-rose-700 dark:text-rose-400">Server unreachable</span>
          </>
        )}
      </div>
    </header>
  );
}
