import { useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import { CheckCircle2, AlertCircle, UserCircle2 } from "lucide-react";
import { api } from "@/api/client";
import { useCurrentUser } from "@/contexts/AuthContext";

interface HealthDto {
  status: "UP" | "DOWN";
}

function useServerHealth() {
  return useQuery({
    queryKey: ["health"],
    queryFn: async () =>
      (await api.get<HealthDto>("/actuator/health", { baseURL: "" })).data,
    refetchInterval: 30_000,
    retry: 1,
  });
}

const ROLE_TONE: Record<string, string> = {
  ADMIN:
    "bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-300",
  OPERATOR:
    "bg-sky-100 text-sky-900 dark:bg-sky-900/30 dark:text-sky-300",
  VIEWER:
    "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  NONE:
    "bg-rose-100 text-rose-900 dark:bg-rose-900/30 dark:text-rose-300",
};

export default function TopBar() {
  const { pathname } = useLocation();
  const { data, isError } = useServerHealth();
  const user = useCurrentUser();
  const healthy = !isError && data?.status === "UP";
  const crumb = pathname === "/" ? "Dashboard" : pathname.slice(1).split("/")[0];

  return (
    <header className="flex h-12 items-center justify-between border-b border-slate-200 bg-white px-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="text-sm text-slate-500 dark:text-slate-400">
        <span className="capitalize">{crumb}</span>
      </div>
      <div className="flex items-center gap-4 text-xs">
        <div className="flex items-center gap-2">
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
        <div className="flex items-center gap-2">
          <UserCircle2 size={14} className="text-slate-400" />
          <span className="text-slate-600 dark:text-slate-400">{user.username || "anonymous"}</span>
          <span
            className={
              "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide " +
              (ROLE_TONE[user.role] ?? ROLE_TONE.NONE)
            }
          >
            {user.role}
          </span>
        </div>
      </div>
    </header>
  );
}
