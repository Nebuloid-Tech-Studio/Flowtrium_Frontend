"use client";

import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Unplug,
  Users,
} from "lucide-react";
import { useRef, useState } from "react";
import { useCurrentUser } from "@/hooks/use-current-user";
import {
  useConnectWorkzen,
  useDisconnectWorkzen,
  useSuggestWorkzenEmployees,
  useWorkzenStatus,
} from "@/hooks/use-workzen";
import type { WorkzenEmployeeSyncResult } from "@/services/workzen.service";

interface WorkZenCardProps {
  onToast: (type: "success" | "error", message: string) => void;
}

/** Maps a failed suggest call to a clear message. Every case says nothing was linked. */
function syncErrorMessage(err: unknown): string {
  const failure = err as { code?: string; status?: number; message?: string };
  switch (failure.code) {
    case "not_connected":
    case "reauth_required":
      return "WorkZen is not connected. Reconnect WorkZen before syncing employees.";
    case "insufficient_scope":
      return "This WorkZen connection does not allow managing employee links. Reconnect WorkZen to grant it.";
    case "rate_limited":
      return "WorkZen is busy right now. Wait a few minutes, then try again.";
    case "provider_unavailable":
    case "client_rejected":
    case "provider_error":
      return "WorkZen could not complete the sync. Some employees may not have been submitted. It is safe to run the sync again, because WorkZen ignores repeated suggestions.";
  }
  if (failure.status === 403) {
    return "Only the organisation Owner can sync employees with WorkZen.";
  }
  return "The employee sync did not complete. Nothing was linked in WorkZen. Please try again.";
}

const STATUS_LABEL: Record<string, string> = {
  PENDING: "awaiting WorkZen approval",
  CONFLICT: "conflicting with an existing link",
  ACTIVE: "already linked",
};

function formatDate(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? null
    : date.toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

export default function WorkZenCard({ onToast }: WorkZenCardProps) {
  const { data, isLoading, error } = useWorkzenStatus(true);
  const connect = useConnectWorkzen();
  const disconnect = useDisconnectWorkzen();
  const suggest = useSuggestWorkzenEmployees();
  const { roleLabel } = useCurrentUser();
  const [redirecting, setRedirecting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [syncConfirming, setSyncConfirming] = useState(false);
  const [syncResult, setSyncResult] =
    useState<WorkzenEmployeeSyncResult | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  // Set synchronously, so a second click can't start another request before React re-renders.
  const syncInFlight = useRef(false);
  const canSync = roleLabel.toUpperCase() === "OWNER";

  const status = data?.data;
  const busy = connect.isPending || redirecting;
  const statusLoadFailed = !!error && !isLoading;
  const notConfigured = status?.configured === false;
  const isConnected = status?.connected === true;
  const needsReauth = status?.status === "REAUTH_REQUIRED";
  const revocationPending = status?.status === "REVOCATION_PENDING";

  async function handleConnect() {
    if (busy) return; // Prevent duplicate authorisation requests.
    try {
      const result = await connect.mutateAsync();
      const url = result.data?.authorizationUrl;
      if (!url) throw new Error("missing authorisation URL");
      setRedirecting(true);
      window.location.href = url;
    } catch (err) {
      const httpStatus = (err as { status?: number })?.status;
      onToast(
        "error",
        httpStatus === 503
          ? "WorkZen is not available on this server yet. Contact your administrator."
          : "Could not start the WorkZen connection. Please try again.",
      );
    }
  }

  async function handleSync() {
    if (syncInFlight.current) return; // Prevent duplicate submissions while one is pending.
    syncInFlight.current = true;
    setSyncError(null);
    setSyncResult(null);
    try {
      const res = await suggest.mutateAsync();
      setSyncResult(res.data ?? null);
    } catch (err) {
      setSyncError(syncErrorMessage(err));
    } finally {
      setSyncConfirming(false);
      syncInFlight.current = false;
    }
  }

  async function handleDisconnect() {
    try {
      await disconnect.mutateAsync();
      setConfirming(false);
      onToast(
        "success",
        "WorkZen disconnected. Your Flowtrium data is unchanged.",
      );
    } catch {
      setConfirming(false);
      onToast(
        "error",
        "WorkZen could not confirm the disconnection. Flowtrium's access is not revoked yet. Please try again.",
      );
    }
  }

  const connectButton = (label: string) => (
    <button
      type="button"
      onClick={handleConnect}
      disabled={busy}
      className="inline-flex h-[34px] items-center gap-2 rounded-lg bg-[#4F46E5] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#4338CA] disabled:opacity-50"
    >
      {busy ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <ExternalLink className="h-3.5 w-3.5" />
      )}
      {busy ? "Opening WorkZen..." : label}
    </button>
  );

  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white">
      <div className="flex items-center gap-3 border-b border-[#E5E7EB] px-6 py-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF2FF]">
          <span className="text-[13px] font-bold text-[#4F46E5]">WZ</span>
        </div>
        <div>
          <h3 className="text-[15px] font-semibold text-[#111827]">WorkZen</h3>
          <p className="text-[13px] text-[#6B7280]">
            View attendance recorded in your WorkZen organisation. WorkZen stays
            the source of truth.
          </p>
        </div>
      </div>

      <div className="px-6 py-5">
        {isLoading && (
          <div className="flex items-center gap-3">
            <Loader2 className="h-4 w-4 animate-spin text-[#6B7280]" />
            <span className="text-[13px] text-[#6B7280]">
              Checking connection...
            </span>
          </div>
        )}

        {statusLoadFailed && (
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" />
            <p className="text-[13px] text-[#6B7280]">
              Could not load the WorkZen status. Refresh the page to try again.
            </p>
          </div>
        )}

        {!isLoading && !statusLoadFailed && notConfigured && (
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
            <div>
              <p className="text-[13px] font-medium text-[#111827]">
                Not available on this server
              </p>
              <p className="mt-1 text-[13px] text-[#6B7280]">
                The WorkZen integration has not been configured yet. Contact
                your administrator.
              </p>
            </div>
          </div>
        )}

        {!isLoading && !statusLoadFailed && !notConfigured && isConnected && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
              <span className="text-[13px] font-medium text-[#10B981]">
                Connected
              </span>
            </div>

            <div className="space-y-2">
              {status?.workzenOrganizationName && (
                <div className="flex items-center gap-2">
                  <span className="text-[13px] text-[#6B7280]">
                    Organisation:
                  </span>
                  <span className="text-[13px] font-medium text-[#111827]">
                    {status.workzenOrganizationName}
                  </span>
                </div>
              )}
              {formatDate(status?.connectedAt ?? null) && (
                <div className="flex items-center gap-2">
                  <span className="text-[13px] text-[#6B7280]">
                    Connected on:
                  </span>
                  <span className="text-[13px] font-medium text-[#111827]">
                    {formatDate(status?.connectedAt ?? null)}
                  </span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <span className="text-[13px] text-[#6B7280]">
                  Last synchronised:
                </span>
                <span className="text-[13px] font-medium text-[#111827]">
                  {formatDate(status?.lastSuccessfulSyncAt ?? null) ??
                    "Not yet"}
                </span>
              </div>
            </div>

            {canSync && (
              <div className="space-y-3 border-t border-[#E5E7EB] pt-4">
                <div>
                  <p className="text-[13px] font-medium text-[#111827]">
                    Employee links
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#6B7280]">
                    Submit your active Flowtrium employees to WorkZen so a
                    WorkZen owner or admin can link them. Nothing is linked
                    automatically.
                  </p>
                </div>

                {syncConfirming ? (
                  <div className="space-y-3 rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] p-4">
                    <p className="text-[13px] text-[#312E81]">
                      Employee suggestions will be submitted to WorkZen for
                      approval. Each employee's name and email are sent. WorkZen
                      does not link anyone until one of its owners or admins
                      approves it there.
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleSync}
                        disabled={suggest.isPending}
                        className="inline-flex h-[34px] items-center gap-2 rounded-lg bg-[#4F46E5] px-4 text-[13px] font-medium text-white hover:bg-[#4338CA] disabled:opacity-50"
                      >
                        {suggest.isPending && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        )}
                        {suggest.isPending
                          ? "Submitting..."
                          : "Submit to WorkZen"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSyncConfirming(false)}
                        disabled={suggest.isPending}
                        className="inline-flex h-[34px] items-center rounded-lg border border-[#D8DCE8] bg-white px-4 text-[13px] font-medium text-[#5F6799] hover:bg-gray-50 disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setSyncResult(null);
                      setSyncError(null);
                      setSyncConfirming(true);
                    }}
                    disabled={suggest.isPending}
                    className="inline-flex h-[34px] items-center gap-2 rounded-lg border border-[#D8DCE8] bg-white px-4 text-[13px] font-medium text-[#4F46E5] hover:bg-gray-50 disabled:opacity-50"
                  >
                    <Users className="h-3.5 w-3.5" />
                    Sync Employees with WorkZen
                  </button>
                )}

                {syncError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] p-3"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" />
                    <p className="text-[13px] text-[#991B1B]">{syncError}</p>
                  </div>
                )}

                {syncResult && (
                  <output className="block space-y-2 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] p-3">
                    <p className="text-[13px] font-medium text-[#065F46]">
                      Submitted {syncResult.submitted}{" "}
                      {syncResult.submitted === 1 ? "employee" : "employees"} to
                      WorkZen.
                    </p>
                    {Object.entries(syncResult.byStatus).length > 0 && (
                      <ul className="text-[12px] text-[#065F46]">
                        {Object.entries(syncResult.byStatus).map(
                          ([status, count]) => (
                            <li key={status}>
                              {count}{" "}
                              {STATUS_LABEL[status] ?? status.toLowerCase()}
                            </li>
                          ),
                        )}
                      </ul>
                    )}
                    <p className="text-[12px] text-[#065F46]">
                      WorkZen approval is still required. A WorkZen owner or
                      admin must approve each suggestion in WorkZen before the
                      employee is linked.
                    </p>
                  </output>
                )}
              </div>
            )}

            {confirming ? (
              <div className="space-y-3 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] p-4">
                <p className="text-[13px] text-[#991B1B]">
                  Disconnect WorkZen? Flowtrium's access to WorkZen is revoked
                  and attendance stops updating here. Your Flowtrium users,
                  employees and history are kept, and WorkZen's own data is not
                  changed.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleDisconnect}
                    disabled={disconnect.isPending}
                    className="inline-flex h-[34px] items-center gap-2 rounded-lg bg-[#DC2626] px-4 text-[13px] font-medium text-white hover:bg-[#B91C1C] disabled:opacity-50"
                  >
                    {disconnect.isPending && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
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
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {connectButton("Reconnect WorkZen")}
                <button
                  type="button"
                  onClick={() => setConfirming(true)}
                  className="inline-flex h-[34px] items-center gap-2 rounded-lg border border-[#D8DCE8] bg-white px-4 text-[13px] font-medium text-[#5F6799] hover:bg-gray-50"
                >
                  <Unplug className="h-3.5 w-3.5" />
                  Disconnect WorkZen
                </button>
              </div>
            )}
          </div>
        )}

        {!isLoading &&
          !statusLoadFailed &&
          !notConfigured &&
          revocationPending && (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                <div>
                  <p className="text-[13px] font-medium text-[#111827]">
                    Disconnection not finished
                  </p>
                  <p className="mt-1 text-[13px] text-[#6B7280]">
                    WorkZen has not confirmed that Flowtrium's access was
                    revoked. Attendance has stopped here, but the access is
                    still valid until this succeeds.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDisconnect}
                disabled={disconnect.isPending}
                className="inline-flex h-[34px] items-center gap-2 rounded-lg bg-[#DC2626] px-4 text-[13px] font-medium text-white hover:bg-[#B91C1C] disabled:opacity-50"
              >
                {disconnect.isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Unplug className="h-3.5 w-3.5" />
                )}
                Retry disconnect
              </button>
            </div>
          )}

        {!isLoading &&
          !statusLoadFailed &&
          !notConfigured &&
          !isConnected &&
          !revocationPending && (
            <div className="space-y-4">
              {needsReauth ? (
                <div className="flex items-start gap-3">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" />
                  <div>
                    <p className="text-[13px] font-medium text-[#111827]">
                      Connection needs attention
                    </p>
                    <p className="mt-1 text-[13px] text-[#6B7280]">
                      WorkZen no longer accepts this connection, so attendance
                      is not updating. Reconnect to restore it.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full bg-[#9CA3AF]" />
                    <span className="text-[13px] text-[#6B7280]">
                      Not connected
                    </span>
                  </div>
                  <p className="max-w-md text-[13px] text-[#6B7280]">
                    Connect your WorkZen organisation to see employee attendance
                    here. You sign in on WorkZen's own page; Flowtrium never
                    sees your WorkZen password.
                  </p>
                </>
              )}
              {connectButton(
                needsReauth ? "Reconnect WorkZen" : "Connect WorkZen",
              )}
            </div>
          )}
      </div>
    </div>
  );
}
