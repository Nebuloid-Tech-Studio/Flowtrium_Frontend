import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { activeChatMention, chatEditRange, chatMentionKey, chatMessageParts, insertChatMention, searchChatMembers, updateChatMentions } from "./google-chat-mentions";

const sam = { memberName: "users/123", displayName: "Sam Lee" };
const otherSam = { memberName: "users/456", displayName: "Sam Lee" };

describe("Google Chat mentions", () => {
  it("opens on @ at the caret, searches case-insensitively, and ignores email addresses", () => {
    assert.deepEqual(activeChatMention("Hello @sa", 9, []), { start: 6, query: "sa" });
    assert.deepEqual(activeChatMention("(@", 2, []), { start: 1, query: "" });
    assert.equal(activeChatMention("sam@example.com", 15, []), null);
    assert.equal(activeChatMention("@sam\n", 5, []), null);
    assert.deepEqual(searchChatMembers([sam, otherSam], "LEE"), [sam, otherSam]);
    assert.deepEqual(searchChatMembers([sam, otherSam], "missing"), []);
  });

  it("wraps keyboard selection; Enter/Tab pick, Escape closes, Shift+Enter and IME keep composing", () => {
    assert.deepEqual(chatMentionKey("ArrowDown", 2, 1), { action: "move", index: 0 });
    assert.deepEqual(chatMentionKey("ArrowUp", 2, 0), { action: "move", index: 1 });
    assert.equal(chatMentionKey("Enter", 2, 0).action, "pick");
    assert.equal(chatMentionKey("Tab", 2, 1).action, "pick");
    assert.equal(chatMentionKey("Escape", 0, 0).action, "dismiss");
    assert.equal(chatMentionKey("Enter", 0, 0).action, "wait");
    assert.equal(chatMentionKey("Enter", 2, 0, true).action, "default");
    assert.equal(chatMentionKey("Enter", 2, 0, false, true).action, "compose");
  });

  it("keeps multiple and duplicate display names tied to their selected Google IDs", () => {
    const first = insertChatMention("Hi @", [], 3, 4, sam);
    const typed = first.text + "and @sa";
    const second = insertChatMention(typed, first.mentions, typed.lastIndexOf("@"), typed.length, otherSam);
    assert.equal(second.text, "Hi @Sam Lee and @Sam Lee ");
    assert.deepEqual(second.mentions.map((m) => m.memberName), [sam.memberName, otherSam.memberName]);
    assert.equal(activeChatMention(first.text, first.caret, first.mentions), null);
    assert.deepEqual(chatMessageParts(second.text, second.mentions).filter((p) => p.memberName).map((p) => p.memberName), ["users/123", "users/456"]);
  });

  it("shifts identities after an edit and drops an edited/deleted mention without changing others", () => {
    const first = insertChatMention("@", [], 0, 1, sam);
    const text = first.text + "and @";
    const draft = insertChatMention(text, first.mentions, text.lastIndexOf("@"), text.length, otherSam);
    const prefixed = "👋 " + draft.text;
    const shifted = updateChatMentions(draft.text, prefixed, draft.mentions);
    assert.equal(shifted[0].startIndex, 3);
    assert.equal(shifted[1].startIndex, draft.mentions[1].startIndex + 3);
    const edited = draft.text.replace("Sam", "Kim");
    assert.deepEqual(updateChatMentions(draft.text, edited, draft.mentions).map((m) => m.memberName), ["users/456"]);
    assert.equal(updateChatMentions(draft.text, "", draft.mentions).length, 0);
  });

  it("inserts in the middle without dropping the suffix or prior selections", () => {
    const next = insertChatMention("Hello @sa, please review", [], 6, 9, sam);
    assert.equal(next.text, "Hello @Sam Lee , please review");
    assert.equal(next.caret, 15);
  });

  it("deleting the first of two identical names retains the second person's identity", () => {
    const first = insertChatMention("@", [], 0, 1, sam);
    const text = first.text + "@";
    const draft = insertChatMention(text, first.mentions, text.length - 1, text.length, otherSam);
    const next = draft.text.slice(9);
    const mentions = updateChatMentions(draft.text, next, draft.mentions, chatEditRange(draft.text, next, 0));
    assert.deepEqual(mentions.map((m) => [m.memberName, m.startIndex]), [["users/456", 0]]);
  });

  it("renders annotated received mentions, including at index zero and everyone, as escaped text segments", () => {
    const text = "@Sam Lee and @all <script>";
    const parts = chatMessageParts(text, [
      { startIndex: 0, length: 8, ...sam },
      { startIndex: 13, length: 4, memberName: "users/all" },
    ]);
    assert.deepEqual(parts.map((p) => p.text), ["@Sam Lee", " and ", "@Everyone", " <script>"]);
    assert.deepEqual(chatMessageParts("ordinary @Sam Lee"), [{ text: "ordinary @Sam Lee" }]);
    assert.deepEqual(chatMessageParts("Hi", [{ startIndex: 20, length: 8, ...sam }]), [{ text: "Hi" }]);
    assert.equal(chatMessageParts("<users/123>", [{ startIndex: 0, length: 11, ...sam }])[0].text, "@Sam Lee");
  });
});
