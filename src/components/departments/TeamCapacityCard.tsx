"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { authFetch } from "@/lib/utils";

interface CapacityRow {
  userId: number;
  name: string;
  designation: string | null;
  isLead: boolean;
  weeklyHours: number;
  openTasks: number;
  openHours: number;
  dueSoonTasks: number;
  dueSoonHours: number;
  unestimatedTasks: number;
  overdueTasks: number;
  loadPercent: number;
}

interface TeamCapacity {
  department: {
    id: number;
    name: string;
    lead: { id: number; name: string } | null;
  };
  window: { from: string; to: string };
  totals: {
    members: number;
    weeklyHours: number;
    dueSoonHours: number;
    loadPercent: number;
  };
  members: CapacityRow[];
}

class HttpError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

function loadColor(percent: number): string {
  if (percent > 100) return "#EF4444";
  if (percent >= 80) return "#F59E0B";
  return "#22C55E";
}

function HoursInput({
  row,
  onSave,
  saving,
}: {
  row: CapacityRow;
  onSave: (hours: number) => void;
  saving: boolean;
}) {
  const [value, setValue] = useState(String(row.weeklyHours));
  const commit = () => {
    const hours = Number(value);
    if (
      Number.isInteger(hours) &&
      hours >= 0 &&
      hours <= 80 &&
      hours !== row.weeklyHours
    )
      onSave(hours);
    else setValue(String(row.weeklyHours));
  };
  return (
    <input
      type="number"
      min={0}
      max={80}
      value={value}
      disabled={saving}
      aria-label={`Weekly hours for ${row.name}`}
      onChange={(e) => setValue(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
      }}
      className="h-7 w-14 rounded-md border border-[#D9DBEA] px-2 text-[12px] outline-none focus:border-[#5665F8]"
    />
  );
}

/** Workload against weekly hours for a team. Hidden for people who may not see it. */
export default function TeamCapacityCard({
  departmentId,
}: {
  departmentId: number;
}) {
  const queryClient = useQueryClient();
  const key = ["team-capacity", departmentId];
  const [error, setError] = useState<string | null>(null);

  const {
    data,
    isLoading,
    error: loadError,
  } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const res = await authFetch(`/teams/${departmentId}/capacity`);
      const json = await res.json();
      if (!res.ok)
        throw new HttpError(
          json?.message || "Failed to load capacity",
          res.status,
        );
      return json.data as TeamCapacity;
    },
    retry: false,
  });

  const save = useMutation({
    mutationFn: async ({
      userId,
      weeklyHours,
    }: {
      userId: number;
      weeklyHours: number;
    }) => {
      const res = await authFetch(`/teams/capacity/${userId}`, {
        method: "PUT",
        body: JSON.stringify({ weeklyHours }),
      });
      const json = await res.json();
      if (!res.ok)
        throw new Error(json?.message || "Could not save weekly hours");
      return json.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
    onError: (err) => setError((err as Error).message),
  });

  if (loadError instanceof HttpError && loadError.status === 403) return null;

  return (
    <div className="rounded-xl border border-[#E5E7EB] p-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[11px] font-medium uppercase tracking-wider text-[#9CA3AF]">
          Team capacity (next 7 days)
        </p>
        {data && (
          <p className="text-[12px] text-[#374151]">
            {data.totals.dueSoonHours} h due of {data.totals.weeklyHours} h
            available ·{" "}
            <span
              className="font-semibold"
              style={{ color: loadColor(data.totals.loadPercent) }}
            >
              {data.totals.loadPercent}%
            </span>
          </p>
        )}
      </div>
      {error && <p className="mb-2 text-[12px] text-[#DC2626]">{error}</p>}
      {isLoading ? (
        <p className="py-4 text-center text-[12px] text-[#9CA3AF]">
          Loading capacity...
        </p>
      ) : loadError ? (
        <p className="py-4 text-center text-[12px] text-[#DC2626]">
          {(loadError as Error).message}
        </p>
      ) : !data || data.members.length === 0 ? (
        <p className="py-4 text-center text-[12px] text-[#9CA3AF]">
          No members in this team yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12px]">
            <thead>
              <tr className="border-b border-[#E5E7EB] text-[#6B7280]">
                <th className="py-2 font-medium">Person</th>
                <th className="py-2 font-medium">Hours / week</th>
                <th className="py-2 font-medium">Open tasks</th>
                <th className="py-2 font-medium">Due in 7 days</th>
                <th className="w-[140px] py-2 font-medium">Load</th>
              </tr>
            </thead>
            <tbody>
              {data.members.map((m) => (
                <tr
                  key={m.userId}
                  className="border-b border-[#F3F4F6] last:border-0"
                >
                  <td className="py-2.5">
                    <span className="font-medium text-[#111827]">{m.name}</span>
                    {m.isLead && (
                      <span className="ml-2 rounded-full bg-[#EEF2FF] px-2 py-0.5 text-[10px] font-medium text-[#4F46E5]">
                        Lead
                      </span>
                    )}
                  </td>
                  <td className="py-2.5">
                    <HoursInput
                      key={m.weeklyHours}
                      row={m}
                      saving={save.isPending}
                      onSave={(weeklyHours) => {
                        setError(null);
                        save.mutate({ userId: m.userId, weeklyHours });
                      }}
                    />
                  </td>
                  <td className="py-2.5 text-[#374151]">
                    {m.openTasks}
                    {m.overdueTasks > 0 && (
                      <span className="ml-1 text-[#EF4444]">
                        ({m.overdueTasks} late)
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 text-[#374151]">
                    {m.dueSoonHours} h · {m.dueSoonTasks} tasks
                    {m.unestimatedTasks > 0 && (
                      <span className="block text-[10px] text-[#9CA3AF]">
                        {m.unestimatedTasks} without an estimate
                      </span>
                    )}
                  </td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 rounded-full bg-[#F3F4F6]">
                        <div
                          className="h-2 rounded-full"
                          style={{
                            width: `${Math.min(100, m.loadPercent)}%`,
                            backgroundColor: loadColor(m.loadPercent),
                          }}
                        />
                      </div>
                      <span
                        className="w-10 text-right font-medium"
                        style={{ color: loadColor(m.loadPercent) }}
                      >
                        {m.loadPercent}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
