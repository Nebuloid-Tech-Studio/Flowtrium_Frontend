"use client";

import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MessageSquare,
  Unplug,
} from "lucide-react";
import {
  useConnectGoogleChat,
  useDisconnectGoogleChat,
  useGoogleChatStatus,
} from "@/hooks/use-google-chat";
import { cn } from "@/lib/utils";

/**
 * Chat Integration. Backed by the existing Google Chat connection (the same one the Messages page
 * uses), so it shows only what the server reports. Nothing here is a placeholder status.
 */
export default function ChatIntegrationCard() {
  const { data, isLoading, error } = useGoogleChatStatus();
  const connect = useConnectGoogleChat();
  const disconnect = useDisconnectGoogleChat();

  const status = data?.data;
  const isConnected = status?.connected === true;
  const hasError = status?.status === "ERROR";
  // A server without Google Chat configured answers 503; show that rather than "Not connected".
  const isConfigured = !error || (error as { status?: number }).status !== 503;

  async function handleConnect() {
    try {
      const res = await connect.mutateAsync();
      const url = res?.data?.authorizationUrl;
      if (url) window.location.href = url;
    } catch {
      // The mutation's error state is shown below; nothing else to do here.
    }
  }

  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white">
      <div className="flex items-center gap-3 border-b border-[#E5E7EB] px-6 py-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF2FF]">
          <MessageSquare className="h-5 w-5 text-[#4F46E5]" />
        </div>
        <div>
          <h3 className="text-[15px] font-semibold text-[#111827]">
            Chat Integration
          </h3>
          <p className="text-[13px] text-[#6B7280]">
            Read and send Google Chat messages from Flowtrium.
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

        {!isLoading && !isConfigured && (
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
            <div>
              <p className="text-[13px] font-medium text-[#111827]">
                Not configured on server
              </p>
              <p className="mt-1 text-[13px] text-[#6B7280]">
                Chat integration is not configured. Contact the administrator.
              </p>
            </div>
          </div>
        )}

        {!isLoading && isConfigured && isConnected && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
              <span className="text-[13px] font-medium text-[#10B981]">
                Connected
              </span>
            </div>
            <button
              type="button"
              onClick={() => disconnect.mutate()}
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

        {!isLoading && isConfigured && !isConnected && (
          <div className="space-y-4">
            {hasError ? (
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" />
                <div>
                  <p className="text-[13px] font-medium text-[#111827]">
                    Connection requires attention
                  </p>
                  <p className="mt-1 text-[13px] text-[#6B7280]">
                    The Google Chat connection encountered an error. Please
                    reconnect.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full bg-[#9CA3AF]" />
                <span className="text-[13px] text-[#6B7280]">
                  Not connected
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={handleConnect}
              disabled={connect.isPending}
              className="inline-flex h-[34px] items-center gap-2 rounded-lg bg-[#4F46E5] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#4338CA] disabled:opacity-50"
            >
              {connect.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ExternalLink className="h-3.5 w-3.5" />
              )}
              {hasError ? "Reconnect" : "Connect Google Chat"}
            </button>
            {connect.isError && (
              <p className="text-[13px] text-[#EF4444]">
                Could not start the Google Chat connection. Please try again.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
