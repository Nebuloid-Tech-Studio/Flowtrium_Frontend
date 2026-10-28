"use client";

import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  HardDrive,
  Loader2,
  Unplug,
} from "lucide-react";
import {
  useDisconnectGoogleDrive,
  useGoogleDriveStatus,
} from "@/hooks/use-google-drive";
import { cn } from "@/lib/utils";

interface GoogleDriveCardProps {
  onReconnect: () => void;
}

export default function GoogleDriveCard({ onReconnect }: GoogleDriveCardProps) {
  const { data, isLoading, error } = useGoogleDriveStatus();
  const disconnect = useDisconnectGoogleDrive();

  const status = data?.data;
  const isConnected = status?.connected === true;
  const hasError = status?.status === "ERROR";
  const isConfigured =
    !error || (error && (error as { status?: number }).status !== 503);

  function handleDisconnect() {
    disconnect.mutate();
  }

  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-[#E5E7EB] px-6 py-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF2FF]">
          <HardDrive className="h-5 w-5 text-[#4F46E5]" />
        </div>
        <div>
          <h3 className="text-[15px] font-semibold text-[#111827]">
            Google Drive
          </h3>
          <p className="text-[13px] text-[#6B7280]">
            Store task attachments and deliverable versions in your Google
            Drive.
          </p>
        </div>
      </div>

      {/* Body */}
      <div className="px-6 py-5">
        {/* Loading */}
        {isLoading && (
          <div className="flex items-center gap-3">
            <Loader2 className="h-4 w-4 animate-spin text-[#6B7280]" />
            <span className="text-[13px] text-[#6B7280]">
              Checking connection...
            </span>
          </div>
        )}

        {/* Not configured */}
        {!isLoading && !isConfigured && (
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
            <div>
              <p className="text-[13px] font-medium text-[#111827]">
                Not configured on server
              </p>
              <p className="mt-1 text-[13px] text-[#6B7280]">
                Google Drive integration is not configured. Contact the
                administrator.
              </p>
            </div>
          </div>
        )}

        {/* Connected */}
        {!isLoading && isConfigured && isConnected && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-5 w-5 items-center justify-center">
                <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
              </div>
              <span className="text-[13px] font-medium text-[#10B981]">
                Connected
              </span>
            </div>

            <div className="space-y-2">
              {status?.displayName && (
                <div className="flex items-center gap-2">
                  <span className="text-[13px] text-[#6B7280]">Account:</span>
                  <span className="text-[13px] font-medium text-[#111827]">
                    {status.displayName}
                  </span>
                </div>
              )}
              {status?.driveType && (
                <div className="flex items-center gap-2">
                  <span className="text-[13px] text-[#6B7280]">Drive:</span>
                  <span className="text-[13px] font-medium text-[#111827]">
                    {status.driveType === "SHARED_DRIVE"
                      ? "Shared Drive"
                      : "My Drive"}
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleDisconnect}
              disabled={disconnect.isPending}
              className={cn(
                "inline-flex h-[34px] items-center gap-2 rounded-lg border border-[#D8DCE8] bg-white px-4 text-[13px] font-medium text-[#5F6799] transition-colors hover:bg-gray-50 disabled:opacity-50",
              )}
            >
              {disconnect.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Unplug className="h-3.5 w-3.5" />
              )}
              {disconnect.isPending ? "Disconnecting..." : "Disconnect"}
            </button>
          </div>
        )}

        {/* Error */}
        {!isLoading && isConfigured && hasError && (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" />
              <div>
                <p className="text-[13px] font-medium text-[#111827]">
                  Connection requires attention
                </p>
                <p className="mt-1 text-[13px] text-[#6B7280]">
                  Google no longer accepts this connection, so uploads are not being saved. Reconnect to fix it.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onReconnect}
              className="inline-flex h-[34px] items-center gap-2 rounded-lg bg-[#4F46E5] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#4338CA]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Reconnect
            </button>
          </div>
        )}

        {/* Disconnected (or no integration) */}
        {!isLoading && isConfigured && !isConnected && !hasError && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="h-2.5 w-2.5 rounded-full bg-[#9CA3AF]" />
              <span className="text-[13px] text-[#6B7280]">Not connected</span>
            </div>

            <p className="max-w-md text-[13px] text-[#6B7280]">
              Connect Google Drive to store Flowtrium task attachments and
              deliverable versions in your Drive.
            </p>

            <button
              type="button"
              onClick={onReconnect}
              className="inline-flex h-[34px] items-center gap-2 rounded-lg bg-[#4F46E5] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#4338CA]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Connect Google Drive
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
