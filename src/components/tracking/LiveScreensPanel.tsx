"use client";

import { ExternalLink, Link2, Loader2, Monitor, RefreshCw } from "lucide-react";
import { type ReactNode, useState } from "react";
import Button from "@/components/ui/Button";
import LiveViewerSection from "@/components/tracking/LiveViewerSection";
import { useLiveActions, useLiveStatus } from "@/hooks/use-live-screens";
import { messageForLiveCode } from "@/lib/live-screens-viewer";
import type { LiveScreensStatus } from "@/types/workzen-live-screens";

// UNTESTED against a running backend. Live Screens through WorkZen. This panel only draws what the backend's status
// route says: there is no build-time switch and nothing here decides who may watch whom. It is rendered inside the
// Owner-only Tracking page, which TrackingGate has already cleared on the server's answer.
//
//   feature off              a short "not available" note (the backend answers 404 LIVE_SCREENS_DISABLED)
//   WorkZen not connected    a pointer to Settings > Integrations
//   permission not granted   an explicit "Allow live screens" step that goes to WorkZen
//   owner not linked         the one-time link flow
//   linked                   the employee list and the viewer

function Note({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "warn" }) {
  return (
    <div
      className={`flex items-start gap-3 rounded-xl border border-dashed px-4 py-4 ${
        tone === "warn" ? "border-[#FDE68A] bg-[#FFFBEB]" : "border-[#D1D5DB] bg-white"
      }`}
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F3F4F6]">
        <Monitor className="h-4 w-4 text-[#6B7280]" />
      </div>
      <div className="min-w-0 text-[13px] text-[#374151]">{children}</div>
    </div>
  );
}

function codeOf(error: unknown): string | undefined {
  return (error as { code?: string } | null)?.code;
}

function AllowLiveScreens() {
  const { authorize } = useLiveActions();
  const go = () =>
    authorize.mutate(undefined, {
      onSuccess: ({ authorizationUrl }) => {
        // Straight to WorkZen, where a WorkZen owner approves the wider permission. Nothing changes until they do.
        window.location.assign(authorizationUrl);
      },
    });
  return (
    <Note>
      <p className="font-semibold text-[#111827]">Live screens need one more permission from WorkZen</p>
      <p className="mt-0.5 text-[12px] leading-5 text-[#6B7280]">
        Your WorkZen connection was set up without live-screen access. A WorkZen owner has to approve it on WorkZen.
        Attendance and your other WorkZen features keep working throughout.
      </p>
      {authorize.isError && (
        <p role="alert" className="mt-2 text-[12px] text-[#B91C1C]">
          {messageForLiveCode(codeOf(authorize.error))}
        </p>
      )}
      <Button size="sm" className="mt-3 gap-2" onClick={go} disabled={authorize.isPending}>
        {authorize.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ExternalLink className="h-3.5 w-3.5" />}
        Allow live screens
      </Button>
    </Note>
  );
}

function LinkSetup({ status }: { status: LiveScreensStatus }) {
  const { requestLink, completeLink } = useLiveActions();
  // The approval URL carries a one-time secret. It lives only here, in memory, and is shown exactly as received.
  const [approvalUrl, setApprovalUrl] = useState<string | null>(null);
  const state = status.link.state;

  if (state === "REVOKING") {
    return (
      <Note tone="warn">
        <p className="font-semibold text-[#92400E]">Your WorkZen link is being withdrawn</p>
        <p className="mt-0.5 text-[12px] text-[#92400E]">Live screens are paused until that finishes. This page updates by itself.</p>
      </Note>
    );
  }

  const request = () =>
    requestLink.mutate(undefined, {
      onSuccess: (result) => {
        setApprovalUrl(result.approvalUrl);
        window.open(result.approvalUrl, "_blank", "noopener,noreferrer");
      },
    });
  const complete = () =>
    completeLink.mutate(undefined, {
      onSuccess: () => setApprovalUrl(null),
    });

  return (
    <Note>
      <p className="font-semibold text-[#111827]">Link your WorkZen owner account</p>
      <p className="mt-0.5 text-[12px] leading-5 text-[#6B7280]">
        To watch live screens, a WorkZen owner has to confirm on WorkZen that this Flowtrium account is theirs. You only do this
        once. WorkZen shows the organization and the exact Flowtrium account being linked, and records every view under that
        owner.
      </p>

      {approvalUrl ? (
        <div className="mt-3 space-y-2">
          <a
            href={approvalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#4F46E5] underline"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open the WorkZen approval page
          </a>
          <p className="text-[12px] text-[#6B7280]">Approve it there, then come back and confirm.</p>
          <Button size="sm" className="gap-2" onClick={complete} disabled={completeLink.isPending}>
            {completeLink.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            I approved it
          </Button>
        </div>
      ) : (
        <>
          {state === "PENDING" && (
            <p className="mt-2 text-[12px] text-[#92400E]">
              A link request is already open, but its approval page can only be opened right after it is requested. Start again to
              get a new one.
            </p>
          )}
          <Button size="sm" className="mt-3 gap-2" onClick={request} disabled={requestLink.isPending}>
            {requestLink.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Link2 className="h-3.5 w-3.5" />}
            {state === "PENDING" ? "Start again" : "Link my WorkZen owner account"}
          </Button>
        </>
      )}

      {requestLink.isError && (
        <p role="alert" className="mt-2 text-[12px] text-[#B91C1C]">
          {messageForLiveCode(codeOf(requestLink.error))}
        </p>
      )}
      {completeLink.isError && (
        <p role="alert" className="mt-2 text-[12px] text-[#B91C1C]">
          {messageForLiveCode(codeOf(completeLink.error))}
        </p>
      )}
    </Note>
  );
}

export default function LiveScreensPanel() {
  const status = useLiveStatus();

  if (status.isLoading) {
    return <div className="h-24 animate-pulse rounded-xl bg-gray-100" aria-busy="true" />;
  }

  if (status.isError) {
    const code = codeOf(status.error);
    if (code === "LIVE_SCREENS_DISABLED") {
      return (
        <Note>
          <p className="font-semibold text-[#111827]">Live screens are not available yet</p>
          <p className="mt-0.5 text-[12px] leading-5 text-[#6B7280]">
            Live screen viewing is not switched on for your organization. Activity Tracking above is not affected.
          </p>
        </Note>
      );
    }
    return (
      <Note tone="warn">
        <p role="alert" className="text-[#92400E]">{messageForLiveCode(code)}</p>
        <Button variant="outline" size="sm" className="mt-3 gap-2" onClick={() => void status.refetch()}>
          <RefreshCw className="h-3.5 w-3.5" />
          Try again
        </Button>
      </Note>
    );
  }

  const data = status.data;
  if (!data) return null;

  if (!data.configured || !data.connected) {
    return (
      <Note>
        <p className="font-semibold text-[#111827]">Connect WorkZen first</p>
        <p className="mt-0.5 text-[12px] leading-5 text-[#6B7280]">
          Live screens use your organization&apos;s WorkZen connection. Connect it in Settings, then Integrations.
        </p>
      </Note>
    );
  }
  if (!data.scopeGranted) return <AllowLiveScreens />;
  if (data.link.state !== "ACTIVE") return <LinkSetup status={data} />;
  return <LiveViewerSection />;
}
