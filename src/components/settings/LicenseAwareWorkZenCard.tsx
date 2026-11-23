"use client";

import { AlertCircle, CheckCircle2, Loader2, Lock, Unplug } from "lucide-react";
import { useState } from "react";
import RequestFeatureButton from "@/components/licensing/RequestFeatureButton";
import RequestWorkZenAccessModal from "@/components/licensing/RequestWorkZenAccessModal";
import WorkZenCard from "@/components/settings/WorkZenCard";
import { useDisconnectWorkzen, useWorkzenStatus } from "@/hooks/use-workzen";
import { useWorkzenUpgradeRequest } from "@/hooks/use-workzen-upgrade-request";
import { isWorkzenLocked, type WorkzenEntitlement } from "@/lib/workzen-entitlement";

// UNTESTED and NOT MOUNTED (Step 8). The Integrations page keeps rendering WorkZenCard directly.
// Mounting this wrapper in place of that line is the approved activation step (see GUIDE licensing-step8.md).
//
// Frontend locking is presentation only. It is not a security boundary: the backend must refuse OAuth
// connects and WorkZen data for unlicensed organizations (Step 2 route map), which it does not do yet.

interface LicenseAwareWorkZenCardProps {
  entitlement: WorkzenEntitlement;
  /** Only the organization Owner manages WorkZen, as today. */
  isOwner: boolean;
  onToast: (type: "success" | "error", message: string) => void;
}

const FEATURES = [
  "Attendance tracking from WorkZen",
  "Leave management",
  "Holiday calendars",
  "Attendance corrections",
  "Team attendance reports",
];

export default function LicenseAwareWorkZenCard({ entitlement, isOwner, onToast }: LicenseAwareWorkZenCardProps) {
  if (!isWorkzenLocked(entitlement)) {
    // UNKNOWN, UNAVAILABLE and ENABLED render exactly what the Integrations page renders today. Members never saw
    // this card before, so they still do not see it.
    return isOwner ? <WorkZenCard onToast={onToast} /> : null;
  }
  return <LockedWorkZenCard isOwner={isOwner} onToast={onToast} />;
}

function LockedWorkZenCard({ isOwner, onToast }: { isOwner: boolean; onToast: LicenseAwareWorkZenCardProps["onToast"] }) {
  // Connection status is read only for the Owner. The endpoint is Owner-only, and members never need it.
  const { data, isLoading, error } = useWorkzenStatus(isOwner);
  const disconnect = useDisconnectWorkzen();
  // Only the Owner can request, so only the Owner's state is read. The button shows Request Pending from the server.
  const upgrade = useWorkzenUpgradeRequest(isOwner);
  const requestStatus = upgrade.query.data?.requestStatus === "PENDING" ? "PENDING" : "NONE";
  const [confirming, setConfirming] = useState(false);
  const [requestOpen, setRequestOpen] = useState(false);

  const status = data?.data;
  // An earlier connection can still hold live access, even though the add-on is off. It is shown as an existing
  // connection to clean up, never as a licensed Connected state. Its credentials are not touched here.
  const hasLiveAccess = status?.connected === true || status?.status === "REVOCATION_PENDING";

  async function handleDisconnect() {
    if (disconnect.isPending) return;
    try {
      await disconnect.mutateAsync();
      setConfirming(false);
      onToast("success", "WorkZen disconnected. Your Flowtrium data is unchanged.");
    } catch {
      setConfirming(false);
      onToast("error", "WorkZen could not confirm the disconnection. Flowtrium's access is not revoked yet. Please try again.");
    }
  }

  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white">
      <div className="flex items-center gap-3 border-b border-[#E5E7EB] px-6 py-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F3F4F6]">
          <Lock className="h-4 w-4 text-[#6B7280]" />
        </div>
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold text-[#111827]">WorkZen</h3>
          <p className="text-[13px] text-[#6B7280]">WorkZen + Attendance is a paid add-on for your organization.</p>
        </div>
      </div>

      <div className="space-y-4 px-6 py-5">
        <div>
          <p className="text-[13px] font-medium text-[#111827]">Included with WorkZen + Attendance</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[13px] text-[#6B7280]">
            {FEATURES.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </div>

        {isOwner && isLoading && (
          <div className="flex items-center gap-2 text-[13px] text-[#6B7280]">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Checking existing connection...
          </div>
        )}

        {isOwner && error && (
          <p className="text-[12px] text-[#6B7280]">
            Could not check for an existing WorkZen connection. Refresh the page to try again.
          </p>
        )}

        {isOwner && hasLiveAccess && (
          <div className="space-y-3 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-4">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
              <p className="text-[13px] text-[#92400E]">
                A WorkZen connection from before the add-on was turned off is still in place. It is not a licensed
                connection. You can disconnect it here. Disconnecting keeps your Flowtrium data.
              </p>
            </div>
            {confirming ? (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleDisconnect}
                  disabled={disconnect.isPending}
                  className="inline-flex h-[34px] items-center gap-2 rounded-lg bg-[#DC2626] px-4 text-[13px] font-medium text-white hover:bg-[#B91C1C] disabled:opacity-50"
                >
                  {disconnect.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Yes, disconnect
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  disabled={disconnect.isPending}
                  className="inline-flex h-[34px] items-center rounded-lg border border-[#D8DCE8] bg-white px-4 text-[13px] font-medium text-[#5F6799] hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="inline-flex h-[34px] items-center gap-2 rounded-lg border border-[#D8DCE8] bg-white px-4 text-[13px] font-medium text-[#5F6799] hover:bg-gray-50"
              >
                <Unplug className="h-3.5 w-3.5" />
                Disconnect WorkZen
              </button>
            )}
          </div>
        )}

        {/* Shown only once the status has actually loaded. An unknown status must not read as "no connection". */}
        {isOwner && status && !hasLiveAccess && (
          <div className="flex items-center gap-2 text-[12px] text-[#6B7280]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#9CA3AF]" />
            No WorkZen connection is active.
          </div>
        )}

        {isOwner ? (
          <div className="flex flex-wrap items-center gap-3 border-t border-[#E5E7EB] pt-4">
            <RequestFeatureButton requestStatus={requestStatus} onClick={() => setRequestOpen(true)} />
            <p className="text-[12px] text-[#6B7280]">Flowtrium reviews each request. Nothing is enabled until it is approved.</p>
          </div>
        ) : (
          <p className="border-t border-[#E5E7EB] pt-4 text-[12px] text-[#6B7280]">
            Ask your organization&apos;s Owner to request WorkZen access.
          </p>
        )}
      </div>

      {requestOpen && <RequestWorkZenAccessModal canRequest={isOwner} onClose={() => setRequestOpen(false)} />}
    </div>
  );
}
