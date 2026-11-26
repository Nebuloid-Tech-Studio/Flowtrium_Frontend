import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sidebarScrollToRestore } from "./sidebar-scroll";

// Regression: clicking a sidebar item reset the menu to the top, because each section's layout remounts the sidebar.
describe("sidebar scroll restoration", () => {
  const tall = { scrollHeight: 1200, clientHeight: 600, scrollTop: 0 };

  it("restores the position the menu was left at, once its items are tall enough", () => {
    assert.equal(sidebarScrollToRestore(340, tall), 340);
  });

  it("restores nothing when no position was remembered (first visit)", () => {
    assert.equal(sidebarScrollToRestore(0, tall), null);
  });

  it("does nothing when the menu already sits at the remembered position", () => {
    assert.equal(sidebarScrollToRestore(340, { ...tall, scrollTop: 340 }), null);
  });

  it("waits while the menu is still too short to show the remembered position, rather than clamping to the top", () => {
    const loading = { scrollHeight: 500, clientHeight: 500, scrollTop: 0 };
    assert.equal(sidebarScrollToRestore(340, loading), null);
  });

  it("restores at the exact bottom of the menu", () => {
    assert.equal(sidebarScrollToRestore(600, tall), 600);
  });

  it("ignores a stored value that is not a usable offset", () => {
    assert.equal(sidebarScrollToRestore(Number.NaN, tall), null);
    assert.equal(sidebarScrollToRestore(-40, tall), null);
  });
});
