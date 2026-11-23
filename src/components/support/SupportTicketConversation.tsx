"use client";

import type { SupportMessage } from "@/types/support-ticket";

// UNTESTED and NOT MOUNTED (Step 9). Shared by the tenant detail popup and the Super Admin review popup.

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function SupportTicketConversation({ messages }: { messages: SupportMessage[] }) {
  if (messages.length === 0) {
    return <p className="py-6 text-center text-[12px] text-[#6B7280]">No messages yet.</p>;
  }

  return (
    <ol className="space-y-3" aria-label="Conversation">
      {messages.map((message) => (
        <li
          key={message.id}
          className={`max-w-[85%] rounded-xl border p-3 ${
            message.fromSupport
              ? "border-[#C7D2FE] bg-[#EEF2FF] text-[#312E81]"
              : "ml-auto border-[#E5E7EB] bg-white text-[#111827]"
          }`}
        >
          <div className="mb-1 flex items-center justify-between gap-3 text-[11px]">
            <span className="font-semibold">{message.fromSupport ? "Flowtrium Support" : message.senderName ?? "You"}</span>
            <time dateTime={message.createdAt} className="text-[#6B7280]">
              {formatDateTime(message.createdAt)}
            </time>
          </div>
          <p className="whitespace-pre-line text-[13px] leading-relaxed">{message.message}</p>
        </li>
      ))}
    </ol>
  );
}
