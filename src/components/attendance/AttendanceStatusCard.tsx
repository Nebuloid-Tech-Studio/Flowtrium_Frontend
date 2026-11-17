import { Clock3, Coffee, Monitor } from "lucide-react";
import type { AttendanceSession } from "@/types/attendance";

export function formatDuration(seconds: number) {
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
}

export default function AttendanceStatusCard({
  session,
  loading,
  error,
}: {
  session?: AttendanceSession | null;
  loading: boolean;
  error?: Error | null;
}) {
  const Icon = session?.status === "ON_BREAK" ? Coffee : Clock3;
  return (
    <section className="rounded-xl border border-[#E5E7EB] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-semibold text-[#111827]">
              {loading
                ? "Loading attendance…"
                : error
                  ? "Attendance unavailable"
                  : session?.status === "ON_BREAK"
                    ? "You are on a break"
                    : session
                      ? "You are checked in"
                      : "You are not checked in"}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {error
                ? error.message
                : session
                  ? `Since ${new Date(session.startedAt).toLocaleString()} · ${session.agent?.name ?? "Registered device"}`
                  : "Your status updates when you clock in through your device app."}
            </p>
          </div>
        </div>
        {session && !error && (
          <div className="text-right">
            <p className="text-2xl font-semibold text-[#111827]">
              {formatDuration(session.workedSeconds)}
            </p>
            <p className="text-xs text-gray-500">
              Worked this session · {formatDuration(session.breakSeconds)} on
              breaks
            </p>
          </div>
        )}
      </div>
      <p className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-3 text-xs text-gray-500">
        <Monitor className="h-4 w-4 shrink-0" />
        Use your registered desktop, mobile, or kiosk app to check in, check
        out, and manage breaks.
      </p>
    </section>
  );
}
