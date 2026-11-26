"use client";

import { Users } from "lucide-react";
import WorkzenNotice from "@/components/attendance/workzen/WorkzenNotice";
import { employeeName, formatClock, formatHours, sessionState, todayInput, toneClass } from "@/components/attendance/workzen/helpers";
import { CARD, TABLE_HEAD } from "@/components/attendance/workzen/styles";
import { useTrackingIdle, useTrackingSessions } from "@/hooks/use-workzen-tracking";
import { isWorkingNow, shiftDateInput } from "@/lib/tracking-presence";

// UNTESTED. Activity Tracking: who is clocked in right now and how much idle time WorkZen has recorded today.
// Everything shown comes from WorkZen through Flowtrium's existing routes. Nothing is calculated or invented here.
//
// What WorkZen does NOT tell us: whether someone is idle at this very moment. It reports idle time as a total for the
// range, so this panel shows "Idle today" and never an "active / idle now" badge it cannot back up.

export default function ActivityTrackingPanel() {
  const date = todayInput();
  const sessions = useTrackingSessions(shiftDateInput(date, -1), shiftDateInput(date, 1));
  const idle = useTrackingIdle(date);

  if (sessions.isLoading) {
    return <div className="h-40 animate-pulse rounded-xl bg-gray-100" aria-busy="true" />;
  }
  if (sessions.isError) {
    return <WorkzenNotice error={sessions.error} isOwner />;
  }

  const timezone = sessions.data?.timezone;
  const all = sessions.data?.items ?? [];
  // Clocked in now means open AND WorkZen's heartbeat is fresh. A stale, unclosed session is not counted as working.
  const clockedIn = all.filter((session) => isWorkingNow(session));
  const onBreak = clockedIn.filter((session) => sessionState(session).tone === "break").length;
  const working = clockedIn.length - onBreak;
  const truncated = (sessions.data?.meta.total ?? all.length) > all.length;

  const idleByEmployee = new Map((idle.data?.employees ?? []).map((row) => [row.externalEmployeeId, row.idleSeconds]));

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Clocked in" value={clockedIn.length} />
        <Stat label="Working" value={working} />
        <Stat label="On break" value={onBreak} />
      </div>

      {idle.isError && (
        <p role="status" className="rounded-lg bg-[#FFFBEB] px-3 py-2 text-[12px] text-[#92400E]">
          Idle time could not be loaded right now. Clock-in status is still shown.
        </p>
      )}

      {clockedIn.length === 0 ? (
        <div className="flex items-center gap-3 rounded-xl border border-dashed border-[#D1D5DB] bg-white px-4 py-6">
          <Users className="h-5 w-5 text-[#9CA3AF]" />
          <p className="text-[13px] text-[#6B7280]">No one is clocked in right now.</p>
        </div>
      ) : (
        <div className={`${CARD} overflow-x-auto`}>
          <table className="w-full min-w-[560px] text-left text-[13px]">
            <thead className={TABLE_HEAD}>
              <tr>
                <th className="px-4 py-2.5 font-medium">Employee</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">Clocked in</th>
                <th className="px-4 py-2.5 font-medium">Worked so far</th>
                <th className="px-4 py-2.5 font-medium">Idle today</th>
              </tr>
            </thead>
            <tbody>
              {clockedIn.map((session) => {
                const state = sessionState(session);
                const idleSeconds = idleByEmployee.get(session.externalEmployeeId);
                return (
                  <tr key={session.sessionId} className="border-t border-[#F3F4F6]">
                    <td className="px-4 py-2.5 font-medium text-[#111827]">{employeeName(session)}</td>
                    <td className="px-4 py-2.5">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${toneClass(state.tone)}`}>
                        {state.label}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-[#374151]">{formatClock(session.startedAt, timezone)}</td>
                    <td className="px-4 py-2.5 text-[#374151]">{formatHours(session.workingSeconds)}</td>
                    <td className="px-4 py-2.5 text-[#374151]">
                      {idle.isError || idleSeconds === undefined ? "—" : formatHours(idleSeconds)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {truncated && (
        <p className="text-[12px] text-[#6B7280]">Showing the first {all.length} sessions of today. More exist in WorkZen.</p>
      )}
      <p className="text-[11px] leading-5 text-[#6B7280]">
        Refreshes every 30 seconds. Only employees linked in WorkZen are included. Idle time is WorkZen&apos;s total for
        today; WorkZen does not report whether someone is idle at this moment.
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className={`${CARD} px-4 py-3`}>
      <p className="text-[11px] font-medium uppercase tracking-wide text-[#6B7280]">{label}</p>
      <p className="mt-1 text-[22px] font-semibold leading-none text-[#111827]">{value}</p>
    </div>
  );
}
