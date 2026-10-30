"use client";

import { ExternalLink, Hash, Loader2, Paperclip, Send, User, Users, X } from "lucide-react";
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import Avatar from "@/components/ui/Avatar";
import {
  PENDING_PREFIX,
  useConversationMessages,
  useSendConversationFile,
  useSendConversationMessage,
} from "@/hooks/use-google-chat-conversations";
import {
  CHAT_FILE_MAX_BYTES,
  type Conversation,
  downloadConversationAttachment,
} from "@/services/google-chat-conversations.service";
import type { GoogleChatAttachment, GoogleChatMessage } from "@/types/google-chat";

// Messages from the same person within this gap are shown as one block.
const GROUP_GAP_MS = 5 * 60 * 1000;
const NEAR_BOTTOM_PX = 120;
const MAX_INPUT_HEIGHT_PX = 140;

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatClock(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDay(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString([], {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function dayOf(iso: string): string {
  return new Date(iso).toDateString();
}

function startsNewGroup(
  msg: GoogleChatMessage,
  previous: GoogleChatMessage | undefined,
): boolean {
  if (!previous) return true;
  if (previous.sender.name !== msg.sender.name) return true;
  return (
    new Date(msg.createTime).getTime() -
      new Date(previous.createTime).getTime() >
    GROUP_GAP_MS
  );
}

export default function ConversationView({
  conversation,
  selfId,
}: {
  conversation: Conversation;
  selfId: string | null;
}) {
  const { data, isLoading, error } = useConversationMessages(
    conversation.spaceId,
  );
  const send = useSendConversationMessage(conversation.spaceId, selfId);
  const sendFile = useSendConversationFile(conversation.spaceId);
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState("");
  const [sendError, setSendError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const hasScrolled = useRef(false);
  const stickToBottom = useRef(true);

  const messages = data?.messages ?? [];
  const lastMessageName = messages[messages.length - 1]?.name;

  // Opening a conversation jumps straight to the latest message. After that the view only follows
  // new messages while the reader is already at the bottom, so reading older ones isn't interrupted.
  // biome-ignore lint/correctness/useExhaustiveDependencies: reacts to the newest message changing
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || messages.length === 0) return;
    if (!hasScrolled.current) {
      list.scrollTop = list.scrollHeight;
      hasScrolled.current = true;
      return;
    }
    if (stickToBottom.current) {
      list.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
    }
  }, [lastMessageName]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function handleScroll() {
    const list = listRef.current;
    if (!list) return;
    stickToBottom.current =
      list.scrollHeight - list.scrollTop - list.clientHeight < NEAR_BOTTOM_PX;
  }

  function resizeInput() {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_INPUT_HEIGHT_PX)}px`;
  }

  function pickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0] ?? null;
    e.target.value = "";
    setSendError(null);
    if (picked && picked.size > CHAT_FILE_MAX_BYTES) {
      setSendError("That file is larger than 25MB.");
      return;
    }
    setFile(picked);
  }

  async function openAttachment(attachment: GoogleChatAttachment) {
    setSendError(null);
    if (attachment.driveFileId) {
      window.open(
        `https://drive.google.com/file/d/${attachment.driveFileId}/view`,
        "_blank",
        "noopener,noreferrer",
      );
      return;
    }
    try {
      await downloadConversationAttachment(conversation.spaceId, attachment);
    } catch (err) {
      setSendError(
        (err as { message?: string })?.message ||
          "The file could not be downloaded.",
      );
    }
  }

  function handleSend() {
    const text = input.trim();
    if (file) {
      setSendError(null);
      stickToBottom.current = true;
      sendFile.mutate(
        { text, file },
        {
          onSuccess: () => {
            setFile(null);
            setInput("");
            requestAnimationFrame(resizeInput);
          },
          onError: (err) =>
            setSendError(
              (err as { message?: string })?.message ||
                "The file could not be sent.",
            ),
        },
      );
      return;
    }
    if (!text) return;
    setInput("");
    setSendError(null);
    stickToBottom.current = true;
    requestAnimationFrame(resizeInput);
    send.mutate(text, {
      onError: (err) => {
        setInput((current) => current || text);
        setSendError(
          (err as { message?: string })?.message || "Failed to send message.",
        );
      },
    });
  }

  const Icon =
    conversation.type === "SPACE"
      ? Hash
      : conversation.type === "GROUP_CHAT"
        ? Users
        : User;

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="flex items-center gap-3 border-b border-[#D9DBEA] px-5 py-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F0F1FF]">
          <Icon className="h-4 w-4 text-[#5665F8]" />
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold text-[#030526]">
            {conversation.displayName}
          </h1>
          <p className="text-xs text-[#9CA3AF]">
            {conversation.type === "SPACE"
              ? "Space"
              : conversation.type === "GROUP_CHAT"
                ? "Group chat"
                : "Direct message"}
          </p>
        </div>
      </div>

      <div
        ref={listRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-5 py-4"
      >
        {isLoading ? (
          <div className="space-y-4">
            {["a", "b", "c"].map((k) => (
              <div key={k} className="flex animate-pulse gap-3">
                <div className="h-8 w-8 rounded-full bg-gray-200" />
                <div className="space-y-2">
                  <div className="h-3 w-24 rounded bg-gray-200" />
                  <div className="h-9 w-56 rounded-xl bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <p className="mt-12 text-center text-sm text-[#DC2626]">
            {(error as { message?: string })?.message ||
              "Failed to load messages."}
          </p>
        ) : messages.length === 0 ? (
          <p className="mt-12 text-center text-sm text-[#9CA3AF]">
            No messages yet. Say hello.
          </p>
        ) : (
          <div>
            {messages.map((msg, index) => {
              const previous = messages[index - 1];
              const isOwn = !!selfId && msg.sender.name === selfId;
              const isPending = msg.name.startsWith(PENDING_PREFIX);
              const newDay =
                !previous || dayOf(previous.createTime) !== dayOf(msg.createTime);
              const newGroup = newDay || startsNewGroup(msg, previous);
              return (
                <Fragment key={msg.name}>
                  {newDay && (
                    <div className="my-4 flex items-center gap-3">
                      <div className="h-px flex-1 bg-[#E5E7EB]" />
                      <span className="text-[11px] font-medium text-[#9CA3AF]">
                        {formatDay(msg.createTime)}
                      </span>
                      <div className="h-px flex-1 bg-[#E5E7EB]" />
                    </div>
                  )}
                  <div
                    className={`flex gap-3 ${isOwn ? "flex-row-reverse" : ""} ${newGroup ? "mt-4" : "mt-1"}`}
                  >
                    <div className="w-8 shrink-0">
                      {newGroup && (
                        <Avatar
                          initials={getInitials(msg.sender.displayName || "?")}
                          size="sm"
                        />
                      )}
                    </div>
                    <div
                      className={`flex max-w-[70%] flex-col ${isOwn ? "items-end" : "items-start"}`}
                    >
                      {newGroup && (
                        <p className="mb-1 text-xs text-[#9CA3AF]">
                          <span
                            className={`font-medium ${isOwn ? "text-[#5665F8]" : "text-[#5F6799]"}`}
                          >
                            {isOwn ? "You" : msg.sender.displayName || "Unknown"}
                          </span>{" "}
                          {formatClock(msg.createTime)}
                        </p>
                      )}
                      {msg.text && (
                        <div
                          title={formatClock(msg.createTime)}
                          className={`whitespace-pre-wrap break-words rounded-xl px-4 py-2 text-sm leading-relaxed transition-opacity ${
                            isOwn
                              ? "bg-[#5665F8] text-white"
                              : "border border-[#D9DBEA] bg-white text-[#030526]"
                          } ${isPending ? "opacity-60" : ""}`}
                        >
                          {msg.text}
                        </div>
                      )}
                      {msg.attachments?.map((a) => (
                        <button
                          key={a.name || a.contentName}
                          type="button"
                          onClick={() => openAttachment(a)}
                          title={a.driveFileId ? "Open in Google Drive" : "Download"}
                          className="mt-1 flex max-w-full items-center gap-2 rounded-xl border border-[#D9DBEA] bg-white px-3 py-2 text-left text-[13px] text-[#030526] hover:bg-[#F7F8FC]"
                        >
                          <Paperclip className="h-3.5 w-3.5 shrink-0 text-[#5F6799]" />
                          <span className="truncate font-medium">{a.contentName}</span>
                          {a.driveFileId && (
                            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </Fragment>
              );
            })}
          </div>
        )}
      </div>

      <div className="border-t border-[#D9DBEA] px-5 py-3">
        {sendError && (
          <p className="mb-2 text-xs font-medium text-[#DC2626]">
            {sendError}{" "}
            {sendError.includes("Google Chat") && (
              <a
                href="https://chat.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                Open Google Chat
              </a>
            )}
          </p>
        )}
        {file && (
          <div className="mb-2 flex items-center gap-2 rounded-lg bg-[#F0F1FF] px-3 py-2 text-xs text-[#030526]">
            <Paperclip className="h-3.5 w-3.5 shrink-0" />
            <span className="min-w-0 flex-1 truncate">{file.name}</span>
            <button
              type="button"
              onClick={() => setFile(null)}
              aria-label="Remove file"
              className="text-[#6B7280] hover:text-[#DC2626]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          onChange={pickFile}
          className="hidden"
          aria-label="Choose a file to send"
        />
        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Attach a file"
            title="Attach a file (up to 25MB). It is shared through Google Chat."
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D9DBEA] bg-white text-[#5F6799] hover:bg-[#F7F8FC]"
          >
            <Paperclip className="h-4 w-4" />
          </button>
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              resizeInput();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={`Message ${conversation.displayName}`}
            rows={1}
            className="flex-1 resize-none rounded-xl border border-[#D9DBEA] bg-white px-4 py-2.5 text-sm text-[#030526] outline-none placeholder:text-[#9CA3AF] focus:border-[#5665F8]"
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={(!input.trim() && !file) || sendFile.isPending}
            aria-label="Send"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#030526] text-white transition-colors hover:bg-[#0a0f3a] disabled:opacity-50"
          >
            {send.isPending || sendFile.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </button>
        </div>
        <p className="mt-1 text-[10px] text-[#9CA3AF]">
          Enter to send, Shift + Enter for a new line
        </p>
      </div>
    </div>
  );
}
