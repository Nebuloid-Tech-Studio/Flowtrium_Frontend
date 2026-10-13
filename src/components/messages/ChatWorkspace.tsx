"use client";

import { MessageSquare } from "lucide-react";
import { useEffect, useState } from "react";
import { useDisconnectGoogleChat } from "@/hooks/use-google-chat";
import { useConversations } from "@/hooks/use-google-chat-conversations";
import type { Conversation } from "@/services/google-chat-conversations.service";
import ConversationSidebar from "./ConversationSidebar";
import ConversationView from "./ConversationView";
import NewConversationModal from "./NewConversationModal";

const LAST_OPEN_KEY = "googleChatLastConversation";

function readLastOpen(): string | null {
  try {
    return localStorage.getItem(LAST_OPEN_KEY);
  } catch {
    return null;
  }
}

export default function ChatWorkspace() {
  const { data, isLoading, error } = useConversations(true);
  const disconnect = useDisconnectGoogleChat();
  const [active, setActive] = useState<Conversation | null>(null);
  const [modal, setModal] = useState<"direct" | "space" | null>(null);

  const conversations = data?.conversations ?? [];

  function open(conversation: Conversation) {
    setActive(conversation);
    try {
      localStorage.setItem(LAST_OPEN_KEY, conversation.spaceId);
    } catch {
      // Storage unavailable: the last conversation just isn't remembered.
    }
  }

  // Reopen the conversation the person was last in, so the page never starts empty.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once, when the list first arrives
  useEffect(() => {
    if (active || conversations.length === 0) return;
    const lastOpen = readLastOpen();
    setActive(
      conversations.find((c) => c.spaceId === lastOpen) ?? conversations[0],
    );
  }, [conversations.length]);

  return (
    <div className="flex h-full">
      <ConversationSidebar
        conversations={conversations}
        loading={isLoading}
        activeId={active?.spaceId ?? null}
        onSelect={open}
        onNewChat={() => setModal("direct")}
        onCreateSpace={() => setModal("space")}
      />

      {active ? (
        <ConversationView
          key={active.spaceId}
          conversation={active}
          selfId={data?.self ?? null}
        />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F0F1FF]">
            <MessageSquare className="h-8 w-8 text-[#5665F8]" />
          </div>
          {error ? (
            <p className="max-w-md text-sm text-[#DC2626]">
              {(error as { message?: string })?.message ||
                "Failed to load conversations."}
            </p>
          ) : isLoading ? (
            <p className="text-sm text-[#5F6799]">Loading conversations...</p>
          ) : (
            <p className="text-sm text-[#5F6799]">
              No conversations yet. Start a new chat with a colleague.
            </p>
          )}
          <button
            type="button"
            onClick={() => disconnect.mutate()}
            disabled={disconnect.isPending}
            className="text-xs font-medium text-[#9CA3AF] underline hover:text-[#5F6799] disabled:opacity-50"
          >
            {disconnect.isPending
              ? "Disconnecting..."
              : "Disconnect Google Chat"}
          </button>
        </div>
      )}

      <NewConversationModal
        mode={modal}
        onClose={() => setModal(null)}
        onOpened={(conversation) => {
          setModal(null);
          open(conversation);
        }}
      />
    </div>
  );
}
