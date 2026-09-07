"use client";

import { Settings, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import {
  useConnectGoogleChat,
  useDisconnectGoogleChat,
  useGoogleChatMembers,
  useGoogleChatMessages,
  useGoogleChatStatus,
  useInitializeGoogleChat,
  useSendGoogleChatMessage,
} from "@/hooks/use-google-chat";

export default function MessagesPage() {
  const { data: statusRes, isLoading: statusLoading } = useGoogleChatStatus();
  const { data: membersRes } = useGoogleChatMembers(
    statusRes?.data?.connected ?? false,
  );
  const [input, setInput] = useState("");
  const [showMemberDrawer, setShowMemberDrawer] = useState(false);

  const connected = statusRes?.data?.connected ?? false;

  return (
    <>
      {statusLoading ? (
        <LoadingState />
      ) : !connected ? (
        <ConnectPrompt />
      ) : (
        <ChatView
          input={input}
          setInput={setInput}
          showMemberDrawer={showMemberDrawer}
          setShowMemberDrawer={setShowMemberDrawer}
          members={membersRes?.data?.members ?? []}
        />
      )}
    </>
  );
}

function LoadingState() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#5665F8] border-t-transparent" />
    </div>
  );
}

function ConnectPrompt() {
  const connect = useConnectGoogleChat();
  const { toast } = useToast();

  const handleConnect = async () => {
    try {
      const res = await connect.mutateAsync();
      const url = res?.data?.authorizationUrl;
      if (url) window.location.href = url;
    } catch {
      toast({ description: "Failed to connect Google Chat" });
    }
  };

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-6">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F0F1FF]">
        <MessageSquareIcon
          className="h-8 w-8 text-[#5665F8]"
          aria-label="Chat"
        />
      </div>
      <h1 className="text-lg font-semibold text-[#030526]">
        Connect to Google Chat
      </h1>
      <p className="max-w-md text-center text-sm text-[#5F6799]">
        Connect your Google account to start messaging your organization through
        Google Chat.
      </p>
      <Button onClick={handleConnect} disabled={connect.isPending}>
        {connect.isPending ? "Connecting..." : "Connect Google Chat"}
      </Button>
    </div>
  );
}

function ChatView({
  input,
  setInput,
  showMemberDrawer,
  setShowMemberDrawer,
  members,
}: {
  input: string;
  setInput: (v: string) => void;
  showMemberDrawer: boolean;
  setShowMemberDrawer: (v: boolean) => void;
  members: { memberName: string; displayName: string; role: string }[];
}) {
  const [spaceReady, setSpaceReady] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const initialize = useInitializeGoogleChat();
  const { data: messagesRes, isLoading: messagesLoading } =
    useGoogleChatMessages(spaceReady);
  const sendMessage = useSendGoogleChatMessage();
  const disconnect = useDisconnectGoogleChat();
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    initialize.mutateAsync(undefined, {
      onSuccess: () => {
        if (!cancelled) setSpaceReady(true);
      },
      onError: (err: unknown) => {
        if (cancelled) return;
        const msg =
          err && typeof err === "object" && "message" in err
            ? String((err as { message: unknown }).message)
            : "Failed to initialize messaging";
        setInitError(msg);
      },
    });
    return () => {
      cancelled = true;
    };
  }, [initialize.mutateAsync]);

  const liveMessages = messagesRes?.data?.messages ?? [];

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on message count change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [liveMessages.length]);

  const handleRetryInit = () => {
    setInitError(null);
    initialize.mutateAsync(undefined, {
      onSuccess: () => setSpaceReady(true),
      onError: (err: unknown) => {
        const msg =
          err && typeof err === "object" && "message" in err
            ? String((err as { message: unknown }).message)
            : "Failed to initialize messaging";
        setInitError(msg);
      },
    });
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || sendMessage.isPending) return;
    setInput("");
    try {
      await sendMessage.mutateAsync(text);
    } catch (err: unknown) {
      setInput(text);
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: unknown }).message)
          : "Failed to send message";
      toast({ description: msg });
    }
  };

  const handleDisconnect = async () => {
    try {
      await disconnect.mutateAsync();
    } catch {
      toast({ description: "Failed to disconnect" });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const userMessageNames = useRef(new Set<string>());
  useEffect(() => {
    for (const msg of liveMessages) {
      userMessageNames.current.add(msg.sender.name);
    }
  }, [liveMessages]);

  if (initError) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 px-6">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50">
          <MessageSquareIcon
            className="h-8 w-8 text-red-400"
            aria-label="Error"
          />
        </div>
        <h1 className="text-lg font-semibold text-[#030526]">
          Initialization Failed
        </h1>
        <p className="max-w-md text-center text-sm text-[#5F6799]">
          {initError}
        </p>
        <Button onClick={handleRetryInit} disabled={initialize.isPending}>
          {initialize.isPending ? "Retrying..." : "Retry"}
        </Button>
      </div>
    );
  }

  if (!spaceReady) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 px-6">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#5665F8] border-t-transparent" />
        <p className="text-sm text-[#5F6799]">
          Setting up organization chat...
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full">
      <div className="flex flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-[#D9DBEA] px-5 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F0F1FF]">
              <MessageSquareIcon
                className="h-4 w-4 text-[#5665F8]"
                aria-label="Chat"
              />
            </div>
            <div>
              <h1 className="text-sm font-semibold text-[#030526]">
                Organization Chat
              </h1>
              <p className="text-xs text-[#9CA3AF]">
                {members.length} member{members.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setShowMemberDrawer(!showMemberDrawer)}
              className="rounded-lg p-2 text-[#5F6799] transition-colors hover:bg-gray-100"
              title="Members"
            >
              <UsersIcon className="h-4 w-4" aria-label="Members" />
            </button>
            <button
              type="button"
              onClick={handleDisconnect}
              className="rounded-lg p-2 text-[#5F6799] transition-colors hover:bg-gray-100"
              title="Disconnect"
            >
              <Settings className="h-4 w-4" aria-label="Disconnect" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {messagesLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#5665F8] border-t-transparent" />
            </div>
          ) : liveMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-[#9CA3AF]">
              <MessageSquareIcon className="h-8 w-8" aria-label="No messages" />
              <span className="text-sm">No messages yet</span>
            </div>
          ) : (
            <div className="space-y-4">
              {liveMessages.map((msg) => {
                const isOwn = userMessageNames.current.has(msg.sender.name);
                return (
                  <div
                    key={msg.name}
                    className={`flex gap-3 ${isOwn ? "flex-row-reverse" : ""}`}
                  >
                    <Avatar
                      initials={getInitials(msg.sender.displayName)}
                      size="sm"
                    />
                    <div className={`max-w-[70%] ${isOwn ? "items-end" : ""}`}>
                      <p
                        className={`mb-1 text-xs font-medium ${isOwn ? "text-right text-[#5665F8]" : "text-[#5F6799]"}`}
                      >
                        {msg.sender.displayName}
                      </p>
                      <div
                        className={`rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                          isOwn
                            ? "bg-[#5665F8] text-white"
                            : "border border-[#D9DBEA] bg-white text-[#030526]"
                        }`}
                      >
                        {msg.text}
                      </div>
                      <p
                        className={`mt-1 text-[10px] text-[#9CA3AF] ${isOwn ? "text-right" : ""}`}
                      >
                        {formatTime(msg.createTime)}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <div className="border-t border-[#D9DBEA] px-5 py-3">
          <div className="flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              rows={1}
              className="flex-1 resize-none rounded-xl border border-[#D9DBEA] bg-white px-4 py-2.5 text-sm text-[#030526] outline-none transition-colors placeholder:text-[#9CA3AF] focus:border-[#5665F8]"
            />
            <Button
              onClick={handleSend}
              disabled={!input.trim() || sendMessage.isPending}
              size="sm"
            >
              {sendMessage.isPending ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <SendIcon className="h-4 w-4" aria-label="Send" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {showMemberDrawer && (
        <div className="w-72 border-l border-[#D9DBEA] bg-white">
          <div className="flex items-center justify-between border-b border-[#D9DBEA] px-4 py-3">
            <h2 className="text-sm font-semibold text-[#030526]">Members</h2>
            <button
              type="button"
              onClick={() => setShowMemberDrawer(false)}
              className="rounded-lg p-1 text-[#5F6799] hover:bg-gray-100"
            >
              <X className="h-4 w-4" aria-label="Close" />
            </button>
          </div>
          <div className="overflow-y-auto p-4">
            {members.length === 0 ? (
              <p className="text-center text-xs text-[#9CA3AF]">
                No members found
              </p>
            ) : (
              <div className="space-y-3">
                {members.map((member) => (
                  <div
                    key={member.memberName}
                    className="flex items-center gap-3"
                  >
                    <Avatar
                      initials={getInitials(member.displayName)}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#030526]">
                        {member.displayName}
                      </p>
                      <p className="truncate text-xs text-[#9CA3AF]">
                        {member.role}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function MessageSquareIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <title>Chat</title>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function SendIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <title>Send</title>
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </svg>
  );
}

function UsersIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <title>Members</title>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function useToast() {
  return {
    toast: ({ description }: { description: string }) => {
      console.error(`Toast: ${description}`);
    },
  };
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}
