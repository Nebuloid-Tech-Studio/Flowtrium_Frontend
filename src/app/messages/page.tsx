"use client";

import { MessageSquare } from "lucide-react";
import { useState } from "react";
import ChatWorkspace from "@/components/messages/ChatWorkspace";
import Button from "@/components/ui/Button";
import {
  useConnectGoogleChat,
  useGoogleChatStatus,
} from "@/hooks/use-google-chat";

export default function MessagesPage() {
  const { data: statusRes, isLoading: statusLoading } = useGoogleChatStatus();
  const connected = statusRes?.data?.connected ?? false;

  if (statusLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#5665F8] border-t-transparent" />
      </div>
    );
  }

  return connected ? <ChatWorkspace /> : <ConnectPrompt />;
}

function ConnectPrompt() {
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

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-6">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F0F1FF]">
        <MessageSquare className="h-8 w-8 text-[#5665F8]" />
      </div>
      <h1 className="text-lg font-semibold text-[#030526]">
        Connect to Google Chat
      </h1>
      <p className="max-w-md text-center text-sm text-[#5F6799]">
        Connect your Google Workspace account to message your colleagues
        through Google Chat.
      </p>
      <Button onClick={handleConnect} disabled={connect.isPending}>
        {connect.isPending ? "Connecting..." : "Connect Google Chat"}
      </Button>
      {error && (
        <p className="max-w-md text-center text-sm text-[#DC2626]">{error}</p>
      )}
    </div>
  );
}
