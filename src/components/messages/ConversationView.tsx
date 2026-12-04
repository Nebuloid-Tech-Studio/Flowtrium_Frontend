"use client";

import { Download, ExternalLink, Hash, Loader2, Paperclip, Send, User, Users, X } from "lucide-react";
import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import Avatar from "@/components/ui/Avatar";
import {
  PENDING_PREFIX,
  useConversationMessages,
  useConversationMembers,
  useSendConversationFile,
  useSendConversationMessage,
} from "@/hooks/use-google-chat-conversations";
import { markChatRead } from "@/hooks/use-unread-messages";
import {
  CHAT_FILE_MAX_BYTES,
  type Conversation,
  downloadConversationAttachment,
  fetchConversationAttachment,
  saveBlob,
} from "@/services/google-chat-conversations.service";
import type { GoogleChatAttachment, GoogleChatMember, GoogleChatMention, GoogleChatMessage } from "@/types/google-chat";
import { activeChatMention, chatEditRange, chatMentionKey, chatMessageParts, insertChatMention, searchChatMembers, updateChatMentions } from "@/lib/google-chat-mentions";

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

function isImage(a: GoogleChatAttachment): boolean {
  return a.contentType.startsWith("image/") && !!a.resourceName;
}

/** An image in a message, loaded through the person's own Google access and shown inline. */
function ChatImage({
  spaceId,
  attachment,
  onOpen,
}: {
  spaceId: string;
  attachment: GoogleChatAttachment;
  onOpen: (image: { url: string; blob: Blob; name: string }) => void;
}) {
  const [image, setImage] = useState<{ url: string; blob: Blob } | null>(null);
  const [failed, setFailed] = useState(false);

  // Keyed on the file itself: the conversation re-reads every few seconds and must not refetch images.
  // biome-ignore lint/correctness/useExhaustiveDependencies: reload only when the file changes
  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;
    fetchConversationAttachment(spaceId, attachment)
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setImage({ url: objectUrl, blob });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [spaceId, attachment.resourceName]);

  if (failed) {
    return (
      <p className="mt-1 text-[12px] text-[#9CA3AF]">
        {attachment.contentName} (image could not be loaded)
      </p>
    );
  }
  if (!image) {
    return <div className="mt-1 h-40 w-56 animate-pulse rounded-xl bg-gray-100" />;
  }
  return (
    <button
      type="button"
      onClick={() => onOpen({ ...image, name: attachment.contentName })}
      title="Open image"
      className="mt-1 block overflow-hidden rounded-xl border border-[#D9DBEA]"
    >
      {/* biome-ignore lint/performance/noImgElement: blob image fetched with the person's own access */}
      <img src={image.url} alt={attachment.contentName} className="max-h-60 max-w-[260px] object-cover" />
    </button>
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
  const [viewing, setViewing] = useState<{ url: string; blob: Blob; name: string } | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState("");
  const [mentions, setMentions] = useState<GoogleChatMention[]>([]);
  const [caret, setCaret] = useState(0);
  const [activeMember, setActiveMember] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const pickerId = useId();
  const mention = activeChatMention(input, caret, mentions);
  const pickerOpen = !!mention && !dismissed;
  const members = useConversationMembers(conversation.spaceId, pickerOpen);
  const suggestions = mention ? searchChatMembers(members.data ?? [], mention.query) : [];
  const selectedMember = Math.min(activeMember, Math.max(0, suggestions.length - 1));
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

  // Reading the conversation (and every new message while it is open) clears its unread badge.
  useEffect(() => {
    if (lastMessageName) void markChatRead(conversation.spaceId);
  }, [conversation.spaceId, lastMessageName]);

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

  function pickMember(member: GoogleChatMember) {
    if (!mention) return;
    const next = insertChatMention(input, mentions, mention.start, caret, member);
    setInput(next.text);
    setMentions(next.mentions);
    setCaret(next.caret);
    setDismissed(true);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(next.caret, next.caret);
      resizeInput();
    });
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
    if (sendFile.isPending) return;
    // Keep offsets against the original text; the server trims after serializing mentions.
    const text = input;
    const draft = { text, mentions };
    if (file) {
      setSendError(null);
      stickToBottom.current = true;
      sendFile.mutate(
        { ...draft, file },
        {
          onSuccess: () => {
            setFile(null);
            setInput("");
            setMentions([]);
            setDismissed(true);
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
    if (!text.trim()) return;
    setInput("");
    setMentions([]);
    setDismissed(true);
    setSendError(null);
    stickToBottom.current = true;
    requestAnimationFrame(resizeInput);
    send.mutate(draft, {
      onError: (err) => {
        // Don't replace a new draft typed while the request was in flight.
        if (!inputRef.current?.value) {
          setInput(text);
          setMentions(draft.mentions);
          requestAnimationFrame(resizeInput);
        }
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
                          {chatMessageParts(msg.text, msg.mentions).map((part, partIndex) => (
                            <Fragment key={`${msg.name}-${partIndex}`}>
                              {part.memberName ? (
                                <span className={`rounded px-0.5 font-semibold ${isOwn ? "bg-white/20" : "bg-[#F0F1FF] text-[#5665F8]"}`}>
                                  {part.text}
                                </span>
                              ) : part.text}
                            </Fragment>
                          ))}
                        </div>
                      )}
                      {msg.attachments?.map((a) =>
                        isImage(a) ? (
                          <ChatImage
                            key={a.name || a.contentName}
                            spaceId={conversation.spaceId}
                            attachment={a}
                            onOpen={setViewing}
                          />
                        ) : (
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
                        ),
                      )}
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
          <div className="relative min-w-0 flex-1">
          {pickerOpen && (
            <div className="absolute bottom-full left-0 z-20 mb-2 w-72 max-w-full rounded-lg border border-[#D9DBEA] bg-white py-1 shadow-lg">
              <p className="px-3 py-1 text-xs font-medium text-[#5F6799]">Mention a space member</p>
              {members.isLoading ? (
                <p role="status" className="px-3 py-2 text-xs text-[#5F6799]">Loading members…</p>
              ) : members.error ? (
                <p role="status" className="px-3 py-2 text-xs text-[#DC2626]">
                  {(members.error as { message?: string }).message || "Members could not be loaded."}
                </p>
              ) : suggestions.length === 0 ? (
                <p role="status" className="px-3 py-2 text-xs text-[#5F6799]">No matching members</p>
              ) : null}
              <ul id={pickerId} role="listbox" aria-label="Space members" className="max-h-52 overflow-y-auto">
                {suggestions.map((member, index) => (
                  <li key={member.memberName} role="option" id={`${pickerId}-${index}`} aria-selected={index === selectedMember}>
                    <button
                      type="button"
                      tabIndex={-1}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => pickMember(member)}
                      ref={(el) => { if (index === selectedMember) el?.scrollIntoView({ block: "nearest" }); }}
                      className={`block w-full px-3 py-2 text-left text-xs ${index === selectedMember ? "bg-[#F0F1FF] text-[#030526]" : "text-[#374151] hover:bg-[#F7F8FC]"}`}
                    >
                      <span className="block font-medium">@{member.displayName}</span>
                      {suggestions.some((other) => other.memberName !== member.memberName && other.displayName === member.displayName) && (
                        <span className="block text-[10px] text-[#9CA3AF]">Google ID: {member.memberName.slice(6)}</span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => {
              setMentions(updateChatMentions(input, e.target.value, mentions,
                chatEditRange(input, e.target.value, e.target.selectionStart)));
              setInput(e.target.value);
              setCaret(e.target.selectionStart);
              setActiveMember(0);
              setDismissed(false);
              resizeInput();
            }}
            onSelect={(e) => {
              setCaret(e.currentTarget.selectionStart);
              setActiveMember(0);
            }}
            onBlur={() => setDismissed(true)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (pickerOpen) {
                const action = chatMentionKey(e.key, suggestions.length, selectedMember, e.shiftKey);
                if (action.action !== "default") {
                  e.preventDefault();
                  if (action.action === "dismiss") setDismissed(true);
                  if (action.action === "move") setActiveMember(action.index);
                  if (action.action === "pick") pickMember(suggestions[selectedMember]);
                  return;
                }
              }
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={`Message ${conversation.displayName}`}
            rows={1}
            disabled={sendFile.isPending}
            aria-label={`Message ${conversation.displayName}`}
            aria-autocomplete="list"
            aria-haspopup="listbox"
            aria-expanded={pickerOpen}
            aria-controls={pickerOpen ? pickerId : undefined}
            aria-activedescendant={pickerOpen && suggestions.length ? `${pickerId}-${selectedMember}` : undefined}
            className="block w-full resize-none rounded-xl border border-[#D9DBEA] bg-white px-4 py-2.5 text-sm text-[#030526] outline-none placeholder:text-[#9CA3AF] focus:border-[#5665F8]"
          />
          </div>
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
          Enter to send, Shift + Enter for a new line. Type @ to mention; ↑/↓ to choose, Enter or Tab to select, Esc to close.
        </p>
      </div>
      {viewing && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-black/80 p-6">
          <div className="flex w-full max-w-4xl items-center justify-between text-white">
            <p className="truncate text-sm font-medium">{viewing.name}</p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => saveBlob(viewing.blob, viewing.name)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium hover:bg-white/25"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </button>
              <button
                type="button"
                onClick={() => setViewing(null)}
                aria-label="Close"
                className="rounded-lg bg-white/15 p-1.5 hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          {/* biome-ignore lint/performance/noImgElement: blob image fetched with the person's own access */}
          <img
            src={viewing.url}
            alt={viewing.name}
            className="max-h-[80vh] max-w-full rounded-lg object-contain"
          />
        </div>
      )}
    </div>
  );
}
