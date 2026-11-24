"use client";

import { Eye, Loader2, Monitor, ShieldAlert, Square } from "lucide-react";
import Button from "@/components/ui/Button";
import { CARD, TABLE_HEAD } from "@/components/attendance/workzen/styles";
import { useLiveEmployees, useLiveViewer } from "@/hooks/use-live-screens";
import { isRetryable, messageForLiveCode } from "@/lib/live-screens-viewer";
import type { LiveEmployee } from "@/types/workzen-live-screens";

// UNTESTED against a running backend. The employee list and the viewer. Everything about who may watch whom is
// decided by the backend; this only draws it. The employee is told by an on-screen indicator for as long as their
// screen is viewed, and this panel says so.

const AVAILABILITY: Record<string, { label: string; tone: string }> = {
  AVAILABLE: { label: "Available", tone: "bg-[#ECFDF5] text-[#047857]" },
  NOT_TRACKING: { label: "Not tracking time", tone: "bg-[#F3F4F6] text-[#6B7280]" },
  MONITORING_DISABLED: { label: "Monitoring off", tone: "bg-[#F3F4F6] text-[#6B7280]" },
  AGENT_OFFLINE: { label: "App offline", tone: "bg-[#FFFBEB] text-[#92400E]" },
  APP_UPDATE_REQUIRED: { label: "App update needed", tone: "bg-[#FFFBEB] text-[#92400E]" },
};

function availability(value: string) {
  return AVAILABILITY[value] ?? { label: "Unavailable", tone: "bg-[#F3F4F6] text-[#6B7280]" };
}

function EmployeeRow({
  employee,
  disabled,
  onView,
}: {
  employee: LiveEmployee;
  disabled: boolean;
  onView: (id: number) => void;
}) {
  const state = availability(employee.availability);
  const canView = employee.availability === "AVAILABLE" && !disabled;
  return (
    <tr className="border-t border-[#F3F4F6]">
      <td className="px-4 py-2.5 text-[#111827]">{employee.displayName || `Employee ${employee.employeeId}`}</td>
      <td className="px-4 py-2.5">
        <span className={`rounded-full px-2 py-0.5 text-[12px] font-medium ${state.tone}`}>{state.label}</span>
      </td>
      <td className="px-4 py-2.5 text-right">
        <Button variant="outline" size="sm" className="gap-1.5" disabled={!canView} onClick={() => onView(employee.employeeId)}>
          <Eye className="h-3.5 w-3.5" />
          View screen
        </Button>
      </td>
    </tr>
  );
}

export default function LiveViewerSection() {
  const employees = useLiveEmployees(true);
  const viewer = useLiveViewer();
  const state = viewer.state;
  const phase = state?.phase ?? "idle";
  const busy = phase !== "idle" && phase !== "ended" && phase !== "error";
  const viewed = employees.data?.find((employee) => employee.employeeId === state?.employeeId);

  return (
    <div className="space-y-3">
      <p role="note" className="flex items-start gap-2 rounded-lg bg-[#F5F7FF] px-3 py-2 text-[12px] text-[#080D69]">
        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          The employee sees an on-screen indicator for as long as their screen is being viewed. Every view is recorded in
          WorkZen under your name. Viewing stops when you leave this page.
        </span>
      </p>

      {phase !== "idle" && state && (
        <div className={`${CARD} space-y-3 p-3 sm:p-4`} aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[13px] font-medium text-[#111827]">
              <Monitor className="h-4 w-4 text-[#4F46E5]" />
              {viewed?.displayName ?? "Live screen"}
            </div>
            {busy && (
              <Button variant="outline" size="sm" className="gap-1.5" onClick={viewer.stop}>
                <Square className="h-3.5 w-3.5" />
                Stop viewing
              </Button>
            )}
          </div>

          {state.frameUrl ? (
            // biome-ignore lint/performance/noImgElement: a short-lived blob URL of a JPEG frame; next/image cannot optimise it
            <img src={state.frameUrl} alt={`Live screen of ${viewed?.displayName ?? "the employee"}`} className="w-full rounded-lg border border-[#E5E7EB] bg-black" />
          ) : (
            <div className="flex min-h-[200px] items-center justify-center rounded-lg border border-dashed border-[#D1D5DB] bg-[#F9FAFB] px-4 text-center text-[13px] text-[#6B7280]">
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {state.message ?? (busy ? "Working…" : "")}
            </div>
          )}

          {state.frameUrl && state.message && <p className="text-[12px] text-[#6B7280]">{state.message}</p>}
          {phase === "error" && (
            <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#FEF2F2] px-3 py-2 text-[12px] text-[#B91C1C]">
              <span>{state.message ?? messageForLiveCode(state.errorCode)}</span>
              {isRetryable(state.errorCode) && state.employeeId !== null && (
                <Button variant="outline" size="sm" onClick={() => viewer.start(state.employeeId as number)}>
                  Try again
                </Button>
              )}
            </div>
          )}
          {phase === "ended" && state.message && <p className="text-[12px] text-[#6B7280]">{state.message}</p>}
        </div>
      )}

      {employees.isLoading ? (
        <div className="h-32 animate-pulse rounded-xl bg-gray-100" aria-busy="true" />
      ) : employees.isError ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#FEF2F2] px-3 py-2 text-[12px] text-[#B91C1C]">
          <span>{messageForLiveCode((employees.error as { code?: string }).code)}</span>
          {isRetryable((employees.error as { code?: string }).code) && (
            <Button variant="outline" size="sm" onClick={() => void employees.refetch()}>
              Try again
            </Button>
          )}
        </div>
      ) : (employees.data ?? []).length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#D1D5DB] bg-white px-4 py-6 text-[13px] text-[#6B7280]">
          No mapped employees are available for live viewing yet.
        </p>
      ) : (
        <div className={`${CARD} overflow-x-auto`}>
          <table className="w-full min-w-[420px] text-left text-[13px]">
            <thead className={TABLE_HEAD}>
              <tr>
                <th className="px-4 py-2.5 font-medium">Employee</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {(employees.data ?? []).map((employee) => (
                <EmployeeRow key={employee.employeeId} employee={employee} disabled={busy} onView={viewer.start} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
