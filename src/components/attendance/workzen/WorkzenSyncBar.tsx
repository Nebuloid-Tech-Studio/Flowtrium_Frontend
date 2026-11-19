"use client";

import { RefreshCw } from "lucide-react";
import Link from "next/link";
import { useWorkzenStatus } from "@/hooks/use-workzen";
import { formatClock, formatDate } from "./helpers";

interface Props {
  onRefresh: () => void;
  refreshing: boolean;
}

/**
 * Owner only (the status endpoint is Owner-only). One compact row: connection state, last successful
 * sync, and refresh. Stacks on narrow screens.
 */
export default function WorkzenSyncBar({ onRefresh, refreshing }: Props) {
  const status = useWorkzenStatus(true);
  const data = status.data?.data;

  let label = "Checking WorkZen connection";
  let dot = "bg-gray-300";
  if (status.isError) {
    label = "WorkZen status unavailable";
    dot = "bg-red-500";
  } else if (data?.connected) {
    label = "Connected to WorkZen";
    dot = "bg-emerald-500";
  } else if (data) {
    label =
      data.status === "REAUTH_REQUIRED"
        ? "WorkZen needs reconnecting"
        : "Not connected to WorkZen";
    dot = "bg-amber-500";
  }

  const last = data?.lastSuccessfulSyncAt;
  let detail: string | null = null;
  if (status.isLoading) detail = "Loading…";
  else if (last) detail = `Last sync ${formatDate(last)}, ${formatClock(last)}`;
  else if (data?.connected) detail = "No successful sync yet";

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-[#E5E7EB] bg-white px-4 py-2.5">
      <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
        <span className={`h-2 w-2 shrink-0 rounded-full ${dot}`} aria-hidden />
        <p className="text-[13px] font-medium text-[#111827]">{label}</p>
        {detail && <p className="text-[12px] text-[#6B7280]">· {detail}</p>}
      </div>
      <div className="flex items-center gap-3">
        {data && !data.connected && (
          <Link
            href="/settings/integrations"
            className="text-[12px] font-medium text-[#4F46E5] hover:underline"
          >
            Open integrations
          </Link>
        )}
        <button
          type="button"
          onClick={() => {
            void status.refetch();
            onRefresh();
          }}
          disabled={refreshing}
          className="flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 text-[12px] font-medium text-[#374151] transition-colors hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>
    </div>
  );
}
