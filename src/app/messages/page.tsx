"use client";

import { MessageSquare } from "lucide-react";
import { useEffect, useState } from "react";
import ChatWorkspace from "@/components/messages/ChatWorkspace";
import Button from "@/components/ui/Button";
import {
  useConnectGoogleChat,
  useGoogleChatStatus,
} from "@/hooks/use-google-chat";

// What Google's sign-in sends back here (?googleChat=...), in plain words.
const RETURN_MESSAGES: Record<string, { ok: boolean; text: string }> = {
  connected: { ok: true, text: "Google Chat is connected." },
  missing_permissions: {
    ok: false,
    text: "Google Chat was not connected because its permissions were not allowed. Connect again and tick every box on Google's permission screen.",
  },
  error: {
    ok: false,
    text: "Google Chat could not be connected. Please try again.",
  },
};

export default function MessagesPage() {
  const { data: statusRes, isLoading: statusLoading } = useGoogleChatStatus();
  const connected = statusRes?.data?.connected ?? false;
  const status = statusRes?.data?.status ?? null;
  const [returned, setReturned] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  // Read once after returning from Google, then tidy the address bar.
  useEffect(() => {
    const url = new URL(window.location.href);
    const result = url.searchParams.get("googleChat");
    if (!result) return;
    setReturned(RETURN_MESSAGES[result] ?? RETURN_MESSAGES.error);
    url.searchParams.delete("googleChat");
    url.searchParams.delete("membership");
    window.history.replaceState(null, "", url.pathname + url.search);
  }, []);

  if (statusLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#5665F8] border-t-transparent" />
      </div>
    );
  }

  if (connected) {
    return (
      <div className="flex h-full flex-col">
        {returned?.ok && (
          <p className="mx-5 mt-3 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2 text-[13px] font-medium text-[#047857]">
            {returned.text}
          </p>
        )}
        <div className="min-h-0 flex-1">
          <ChatWorkspace />
        </div>
      </div>
    );
  }

  return (
    <ConnectPrompt
      status={status}
      notice={returned && !returned.ok ? returned.text : null}
    />
  );
}

function ConnectPrompt({
  status,
  notice,
}: {
  status: string | null;
  notice: string | null;
}) {
  const connect = useConnectGoogleChat();
  const [error, setError] = useState<string | null>(null);

  const handleConnect = async () => {
    setError(null);
    try {
      const res = await connect.mutateAsync();
      const url = res?.data?.authorizationUrl;
      if (url) window.location.href = url;
    } catch (err) {
      setError(
        (err as { message?: string })?.message ||
          "Failed to connect Google Chat.",
      );
    }
  };

  // Why the person has to (re)connect, when we know.
  const reason =
    status === "MISSING_PERMISSIONS"
      ? "Your Google Chat connection is missing permissions, so messages can't load. Connect again and tick every box on Google's permission screen."
      : status === "ERROR"
        ? "Your Google Chat connection stopped working (it may have been revoked or expired). Connect it again."
        : null;

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-6">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F0F1FF]">
        <MessageSquare className="h-8 w-8 text-[#5665F8]" />
      </div>
      <h1 className="text-lg font-semibold text-[#030526]">
        {reason ? "Reconnect Google Chat" : "Connect to Google Chat"}
      </h1>
      <p className="max-w-md text-center text-sm text-[#5F6799]">
        {reason ??
          "Connect your Google Workspace account to message your colleagues through Google Chat."}
      </p>
      {notice && (
        <p className="max-w-md rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-2 text-center text-sm text-[#DC2626]">
          {notice}
        </p>
      )}
      <Button onClick={handleConnect} disabled={connect.isPending}>
        {connect.isPending
          ? "Connecting..."
          : reason
            ? "Reconnect Google Chat"
            : "Connect Google Chat"}
      </Button>
      {error && (
        <p className="max-w-md text-center text-sm text-[#DC2626]">{error}</p>
      )}
    </div>
  );
}
