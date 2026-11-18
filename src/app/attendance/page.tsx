"use client";

import { RefreshCw } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import AttendanceDataTable from "@/components/attendance/AttendanceDataTable";
import AttendanceStatusCard from "@/components/attendance/AttendanceStatusCard";
import AttendanceSummaryCards from "@/components/attendance/AttendanceSummaryCards";
import ManualEntryCard from "@/components/attendance/ManualEntryCard";
import PageHeader from "@/components/navigation/PageHeader";
import { useAttendance } from "@/hooks/use-attendance";
import { useCurrentUser } from "@/hooks/use-current-user";
import { usePermissions } from "@/hooks/use-permissions";

function dateInput(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function AttendancePage() {
  const { roleLabel } = useCurrentUser();
  const permissions = usePermissions();
  const isManager = ["OWNER", "MANAGER"].includes(roleLabel.toUpperCase());
  const canViewTeam = isManager && !!permissions?.includes("MANAGE_ATTENDANCE");
  // Only the Owner approves manual entries.
  const isOwner = roleLabel.toUpperCase() === "OWNER";
  const [team, setTeam] = useState(false);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [page, setPage] = useState(1);
  useEffect(() => {
    const now = new Date();
    setFrom(dateInput(new Date(now.getFullYear(), now.getMonth(), 1)));
    setTo(dateInput(now));
  }, []);
  const start = from ? new Date(`${from}T00:00:00`) : null;
  const end = to ? new Date(`${to}T00:00:00`) : null;
  if (end) end.setDate(end.getDate() + 1);
  const valid =
    !!start &&
    !!end &&
    Number.isFinite(start.getTime()) &&
    Number.isFinite(end.getTime()) &&
    end > start &&
    end.getTime() - start.getTime() <= 366 * 86400000;
  const selectedTeam = team && canViewTeam;
  const attendance = useAttendance(
    selectedTeam,
    {
      from: valid ? start.toISOString() : "",
      to: valid ? end.toISOString() : "",
      page,
      limit: 20,
      employeeId: selectedTeam && employeeId ? Number(employeeId) : undefined,
    },
    !!permissions?.includes("VIEW_ATTENDANCE"),
  );
  const rows = (attendance.summary.data?.employees ?? []).filter(
    (row) =>
      !selectedTeam || !employeeId || String(row.employeeId) === employeeId,
  );
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader
          title="Attendance"
          subtitle="Track work hours, breaks, and attendance from your registered devices."
        />
        <div className="flex items-center gap-3">
          {isManager && permissions?.includes("MANAGE_DEVICES") && (
            <Link
              href="/settings/integrations#attendance-devices"
              className="text-sm font-medium text-indigo-600"
            >
              Manage devices
            </Link>
          )}
          <button
            type="button"
            onClick={() => {
              void attendance.current.refetch();
              if (valid) {
                void attendance.history.refetch();
                void attendance.summary.refetch();
              }
            }}
            className="flex items-center gap-2 rounded-lg border bg-white px-3 py-2 text-sm"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>
      </div>
      <AttendanceStatusCard
        session={attendance.current.data}
        loading={attendance.current.isLoading}
        error={attendance.current.error}
      />
      <ManualEntryCard canDecide={isOwner} />
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4">
        {canViewTeam && (
          <div className="mr-auto flex rounded-lg bg-gray-100 p-1">
            {[false, true].map((value) => (
              <button
                type="button"
                key={String(value)}
                onClick={() => {
                  setTeam(value);
                  setEmployeeId("");
                  setPage(1);
                }}
                className={`rounded-md px-4 py-2 text-sm ${team === value ? "bg-white font-medium text-indigo-600 shadow-sm" : "text-gray-500"}`}
              >
                {value ? "Team attendance" : "My attendance"}
              </button>
            ))}
          </div>
        )}
        <label className="text-xs text-gray-600">
          From
          <input
            type="date"
            value={from}
            onChange={(event) => {
              setFrom(event.target.value);
              setEmployeeId("");
              setPage(1);
            }}
            className="mt-1 block rounded-lg border border-gray-200 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-xs text-gray-600">
          Through
          <input
            type="date"
            value={to}
            onChange={(event) => {
              setTo(event.target.value);
              setEmployeeId("");
              setPage(1);
            }}
            className="mt-1 block rounded-lg border border-gray-200 px-3 py-2 text-sm"
          />
        </label>
        {selectedTeam && (
          <label className="text-xs text-gray-600">
            Employee
            <select
              value={employeeId}
              onChange={(event) => {
                setEmployeeId(event.target.value);
                setPage(1);
              }}
              className="mt-1 block rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
            >
              <option value="">All employees</option>
              {attendance.summary.data?.employees.map((row) => (
                <option value={row.employeeId} key={row.employeeId}>
                  {row.name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {!valid && from && to && (
        <p role="alert" className="text-sm text-red-600">
          Choose a valid date range of up to 366 days.
        </p>
      )}
      {attendance.summary.error && (
        <p role="alert" className="text-sm text-red-600">
          {attendance.summary.error.message}
        </p>
      )}
      <AttendanceSummaryCards
        rows={rows}
        loading={attendance.summary.isLoading}
        unavailable={!valid || !!attendance.summary.error}
      />
      {valid && (
        <AttendanceDataTable
          data={attendance.history.data}
          team={selectedTeam}
          loading={attendance.history.isLoading}
          error={attendance.history.error}
          page={page}
          onPage={setPage}
        />
      )}
    </div>
  );
}
