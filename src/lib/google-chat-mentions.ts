import type { GoogleChatMember, GoogleChatMention } from "@/types/google-chat";

/** Detect a new mention at the caret, excluding email addresses and existing selections. */
export function activeChatMention(text: string, caret: number, mentions: GoogleChatMention[]) {
  const before = text.slice(0, caret);
  const start = before.lastIndexOf("@");
  if (start < 0 || (start > 0 && !/[\s([{]/.test(before[start - 1]))) return null;
  const query = before.slice(start + 1);
  if (query.length > 80 || /[\n@]/.test(query)
    || mentions.some((m) => start >= m.startIndex && start < m.startIndex + m.length)) return null;
  return { start, query };
}

export function searchChatMembers(members: GoogleChatMember[], query: string) {
  const term = query.trim().toLocaleLowerCase();
  return members.filter((m) => m.displayName.toLocaleLowerCase().includes(term)
    || m.memberName.includes(term));
}

/** Picker keys take precedence over sending, including while members load or no results match. */
export function chatMentionKey(key: string, count: number, active: number, shift = false, composing = false) {
  if (composing) return { action: "compose" as const };
  if (key === "Escape") return { action: "dismiss" as const };
  if (count > 0 && (key === "ArrowDown" || key === "ArrowUp")) {
    return { action: "move" as const, index: (active + (key === "ArrowDown" ? 1 : -1) + count) % count };
  }
  if (count > 0 && ((key === "Enter" && !shift) || key === "Tab")) return { action: "pick" as const };
  if (key === "Enter" && !shift) return { action: "wait" as const };
  return { action: "default" as const };
}

/** Preserve identities outside an edit, shift later mentions, and discard edited mention labels. */
export function updateChatMentions(previous: string, next: string, mentions: GoogleChatMention[], edit?: { start: number; end: number }) {
  let start = 0;
  while (start < previous.length && start < next.length && previous[start] === next[start]) start++;
  let oldEnd = previous.length;
  let newEnd = next.length;
  while (oldEnd > start && newEnd > start && previous[oldEnd - 1] === next[newEnd - 1]) {
    oldEnd--;
    newEnd--;
  }
  if (edit) {
    start = edit.start;
    oldEnd = edit.end;
  }
  const delta = next.length - previous.length;
  return mentions.flatMap((m) => {
    if (m.startIndex + m.length <= start) return [m];
    if (m.startIndex >= oldEnd) return [{ ...m, startIndex: m.startIndex + delta }];
    return [];
  });
}

/** The post-edit caret disambiguates deleting one of two identical mention labels. */
export function chatEditRange(previous: string, next: string, caret: number) {
  const end = previous.length - (next.length - caret);
  if (end < 0 || end > previous.length || previous.slice(end) !== next.slice(caret)) {
    // A noncontiguous edit (for example undo) cannot safely retain selected identities.
    return { start: 0, end: previous.length };
  }
  let start = 0;
  while (start < end && start < caret && previous[start] === next[start]) start++;
  return { start, end };
}

export function insertChatMention(text: string, mentions: GoogleChatMention[], start: number, caret: number, member: GoogleChatMember) {
  const label = `@${member.displayName}`;
  const next = text.slice(0, start) + label + " " + text.slice(caret);
  const remaining = updateChatMentions(text, next, mentions, { start, end: caret });
  return {
    text: next,
    mentions: [...remaining, { startIndex: start, length: label.length, ...member }].sort((a, b) => a.startIndex - b.startIndex),
    caret: start + label.length + 1,
  };
}

/** Use Google's annotations, never infer mentions from ordinary @text. React escapes every segment. */
export function chatMessageParts(text: string, mentions: GoogleChatMention[] = []) {
  const parts: Array<{ text: string; memberName?: string }> = [];
  let end = 0;
  for (const m of [...mentions].sort((a, b) => a.startIndex - b.startIndex)) {
    if (!Number.isInteger(m.startIndex) || !Number.isInteger(m.length) || m.startIndex < end
      || m.length < 1 || m.startIndex + m.length > text.length) continue;
    if (m.startIndex > end) parts.push({ text: text.slice(end, m.startIndex) });
    const original = text.slice(m.startIndex, m.startIndex + m.length);
    const label = m.memberName === "users/all" ? "@Everyone"
      : m.displayName ? `@${m.displayName}` : original.startsWith("@") ? original : "@User";
    parts.push({ text: label, memberName: m.memberName });
    end = m.startIndex + m.length;
  }
  if (end < text.length) parts.push({ text: text.slice(end) });
  return parts;
}
