import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import NotificationText from "../components/layout/NotificationText";
import { displayMessage, NO_DETAILS } from "./notification-content";

const item = {
  title: "Task Assigned",
  message: 'Rahul assigned you the task "Homepage Design" in the "Website Redesign" project.',
  read: false,
  available: true,
};

const render = (overrides: Partial<Parameters<typeof NotificationText>[0]["item"]> = {}, preview = false) =>
  renderToStaticMarkup(createElement(NotificationText, { item: { ...item, ...overrides }, preview }));

describe("displayMessage", () => {
  it("shows the stored message, trimmed", () => {
    assert.equal(displayMessage({ message: "  Priya commented.  " }), "Priya commented.");
  });

  it("falls back to neutral wording when there is none", () => {
    for (const message of [null, undefined, "", "   \n "]) {
      assert.equal(displayMessage({ message, available: true }), NO_DETAILS);
    }
  });

  it("adds nothing to a notification about something no longer open to the reader", () => {
    assert.equal(displayMessage({ message: null, available: false }), null);
  });
});

describe("NotificationText", () => {
  it("shows the title with the message below it", () => {
    const html = render();
    const title = html.indexOf("Task Assigned");
    assert.ok(title >= 0 && html.indexOf("assigned you the task") > title);
  });

  it("marks unread titles more strongly than read ones", () => {
    assert.match(render(), /font-semibold/);
    assert.match(render({ read: true }), /font-medium/);
    assert.doesNotMatch(render({ read: true }), /font-semibold/);
  });

  it("wraps long messages in full, never on a single cut-off line", () => {
    const long = `${"A very long explanation. ".repeat(20)}${"x".repeat(200)} END`;
    const html = render({ message: long });
    assert.ok(html.includes("END"));
    assert.match(html, /\[overflow-wrap:anywhere\]/);
    assert.doesNotMatch(html, /truncate|line-clamp|title="/);
  });

  it("cuts only a preview, after a few lines", () => {
    const html = render({}, true);
    assert.match(html, /line-clamp-3/);
    assert.doesNotMatch(html, /truncate/);
  });

  it("renders comment text as text, not markup", () => {
    const html = render({ message: 'Priya commented: "<img src=x onerror=alert(1)>"' });
    assert.ok(!html.includes("<img"));
    assert.ok(html.includes("&lt;img"));
  });

  it("shows only the safe notice for something no longer open to the reader", () => {
    const html = render({ title: "This item is no longer available", message: null, available: false });
    assert.ok(html.includes("This item is no longer available"));
    assert.ok(!html.includes(NO_DETAILS));
    assert.equal(html.match(/<span/g)?.length, 1);
  });

  it("gives every other notification a message", () => {
    const html = render({ message: null });
    assert.ok(html.includes(NO_DETAILS));
  });
});
