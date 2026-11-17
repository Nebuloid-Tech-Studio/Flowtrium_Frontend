import type { AttendanceHistory } from "@/types/attendance";
import { formatDuration } from "./AttendanceStatusCard";

const modes = { WFO: "Office", WFH: "Home", ON_SITE: "On site" };

export default function AttendanceDataTable({
  data,
  team,
  loading,
  error,
  page,
  onPage,
}: {
  data?: AttendanceHistory;
  team: boolean;
  loading: boolean;
  error: Error | null;
  page: number;
  onPage: (page: number) => void;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
      <div className="border-b border-gray-100 p-5">
        <h2 className="font-semibold text-gray-900">
          {team ? "Team attendance" : "My attendance history"}
        </h2>
        <p className="mt-1 text-xs text-gray-500">
          Times use your device timezone. Each row shows the full session
          duration.
        </p>
      </div>
      {error ? (
        <p role="alert" className="p-6 text-sm text-red-600">
          {error.message}
        </p>
      ) : loading ? (
        <p className="p-6 text-sm text-gray-500">Loading sessions…</p>
      ) : !data?.sessions.length ? (
        <div className="p-10 text-center">
          <p className="font-medium text-gray-800">No attendance records</p>
          <p className="mt-1 text-sm text-gray-500">
            Sessions from your registered device app will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                {[
                  ...(team ? ["Employee"] : []),
                  "Check-in",
                  "Check-out",
                  "Breaks",
                  "Worked",
                  "Work mode",
                  "Device",
                  "Status",
                ].map((heading) => (
                  <th key={heading} className="px-5 py-3 font-medium">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.sessions.map((session) => (
                <tr key={session.id}>
                  {team && (
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">
                        {session.employee?.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {session.employee?.email}
                      </p>
                    </td>
                  )}
                  <td className="px-5 py-4">
                    {new Date(session.startedAt).toLocaleString()}
                  </td>
                  <td className="px-5 py-4">
                    {session.endedAt
                      ? new Date(session.endedAt).toLocaleString()
                      : "In progress"}
                  </td>
                  <td className="px-5 py-4">
                    {formatDuration(session.breakSeconds)}
                  </td>
                  <td className="px-5 py-4 font-medium">
                    {formatDuration(session.workedSeconds)}
                  </td>
                  <td className="px-5 py-4">{modes[session.workMode]}</td>
                  <td className="px-5 py-4">{session.agent?.name ?? "—"}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs ${session.status === "WORKING" ? "bg-green-50 text-green-700" : session.status === "ON_BREAK" ? "bg-amber-50 text-amber-700" : "bg-gray-100 text-gray-600"}`}
                    >
                      {session.status === "WORKING"
                        ? "Working"
                        : session.status === "ON_BREAK"
                          ? "On break"
                          : "Checked out"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && !error && (
        <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3 text-sm text-gray-500">
          <span>
            {data.meta.total} sessions · Page {page} of{" "}
            {Math.max(1, data.meta.totalPages)}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={loading || page <= 1}
              onClick={() => onPage(page - 1)}
              className="rounded-lg border px-3 py-1.5 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={loading || page >= data.meta.totalPages}
              onClick={() => onPage(page + 1)}
              className="rounded-lg border px-3 py-1.5 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
