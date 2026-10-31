"use client";

import { Hash, MessageSquarePlus, Plus, Search, User, Users } from "lucide-react";
import { useState } from "react";
import { useUnreadMessages } from "@/hooks/use-unread-messages";
import type { Conversation } from "@/services/google-chat-conversations.service";

function Section({
  title,
  items,
  activeId,
  unread,
  onSelect,
}: {
  title: string;
  items: Conversation[];
  activeId: string | null;
  unread: Set<string>;
  onSelect: (conversation: Conversation) => void;
}) {
  return (
    <div className="mb-4">
      <p className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-wide text-[#9CA3AF]">
        {title}
      </p>
      {items.length === 0 ? (
        <p className="px-3 py-1 text-xs text-[#9CA3AF]">None yet</p>
      ) : (
        items.map((item) => {
          const Icon =
            item.type === "SPACE"
              ? Hash
              : item.type === "GROUP_CHAT"
                ? Users
                : User;
          const active = item.spaceId === activeId;
          return (
            <button
              key={item.spaceId}
              type="button"
              onClick={() => onSelect(item)}
              title={item.displayName}
              className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] transition-colors ${
                active
                  ? "bg-[#E8EEFF] font-semibold text-[#1E3A8A]"
                  : "text-[#374151] hover:bg-gray-50"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className={`truncate ${unread.has(item.spaceId) && !active ? "font-semibold text-[#030526]" : ""}`}>
                {item.displayName}
              </span>
              {unread.has(item.spaceId) && !active && (
                <span
                  className="ml-auto h-2.5 w-2.5 shrink-0 rounded-full bg-[#DC2626]"
                  title="New messages"
                />
              )}
              {item.pending && (
                <span className="ml-auto shrink-0 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-medium text-[#B45309]">
                  Invitation
                </span>
              )}
            </button>
          );
        })
      )}
    </div>
  );
}

export default function ConversationSidebar({
  conversations,
  loading,
  activeId,
  onSelect,
  onNewChat,
  onCreateSpace,
}: {
  conversations: Conversation[];
  loading: boolean;
  activeId: string | null;
  onSelect: (conversation: Conversation) => void;
  onNewChat: () => void;
  onCreateSpace: () => void;
}) {
  const [search, setSearch] = useState("");
  const unreadChats = useUnreadMessages();
  const unread = new Set(unreadChats.conversations.map((c) => c.spaceId));

  const term = search.trim().toLowerCase();
  const visible = term
    ? conversations.filter((c) => c.displayName.toLowerCase().includes(term))
    : conversations;
  const direct = visible.filter((c) => c.type !== "SPACE");
  const spaces = visible.filter((c) => c.type === "SPACE");

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-[#D9DBEA] bg-white">
      <div className="space-y-2 border-b border-[#D9DBEA] p-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onNewChat}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#030526] px-3 py-2 text-[12px] font-medium text-white hover:bg-[#0a0f3a]"
          >
            <MessageSquarePlus className="h-4 w-4" />
            New chat
          </button>
          <button
            type="button"
            onClick={onCreateSpace}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-[#D9DBEA] px-3 py-2 text-[12px] font-medium text-[#374151] hover:bg-gray-50"
          >
            <Plus className="h-4 w-4" />
            Space
          </button>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9CA3AF]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations"
            aria-label="Search conversations"
            className="h-8 w-full rounded-lg border border-[#D9DBEA] pl-8 pr-2 text-[12px] outline-none placeholder:text-[#9CA3AF] focus:border-[#5665F8]"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-2 pt-3">
        {loading ? (
          <div className="space-y-2 px-2">
            {["a", "b", "c", "d"].map((k) => (
              <div
                key={k}
                className="h-8 animate-pulse rounded-lg bg-gray-100"
              />
            ))}
          </div>
        ) : (
          <>
            <Section
              title="Direct messages"
              items={direct}
              activeId={activeId}
              unread={unread}
              onSelect={onSelect}
            />
            <Section
              title="Spaces"
              items={spaces}
              activeId={activeId}
              unread={unread}
              onSelect={onSelect}
            />
          </>
        )}
      </div>
    </aside>
  );
}
