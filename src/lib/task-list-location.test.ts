import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { taskListLocation, taskListSearch } from "./task-list-location";

describe("task list return location", () => {
  it("round-trips tabs, search, pagination, review and assignment filters without retaining task data", () => {
    const original = new URLSearchParams("tab=completed&page=4&search=brand+review&status=approved&priority=HIGH&project=p1&department=3&assignee=9&needsMyReview=true");
    const state = taskListLocation(original);
    assert.equal(state.tab, "completed");
    assert.equal(state.page, 4);
    assert.equal(state.search, "brand review");
    assert.equal(state.needsMyReview, true);
    assert.deepEqual(taskListLocation(new URLSearchParams(taskListSearch(original, state))), state);
    assert.equal("tasks" in state, false);
    assert.equal("permissions" in state, false);
  });
  it("rejects invalid pages and tabs from incoming links", () => {
    for (const page of ["-4", "NaN", "Infinity", "1.5", "9007199254740992"]) {
      assert.equal(taskListLocation(new URLSearchParams(`page=${page}&tab=unknown`)).page, 1);
      assert.equal(taskListLocation(new URLSearchParams(`page=${page}&tab=unknown`)).tab, "ongoing");
    }
  });
  it("retains unrelated parameters and removes default filters without losing special characters", () => {
    const params = new URLSearchParams("new=1&project=old&page=8&search=old");
    const defaults = taskListLocation(new URLSearchParams());
    const query = new URLSearchParams(taskListSearch(params, { ...defaults, search: "A&B / café" }));
    assert.equal(query.get("new"), "1");
    assert.equal(query.get("search"), "A&B / café");
    assert.equal(query.has("page"), false);
    assert.equal(query.has("project"), false);
    assert.equal(params.get("page"), "8");
  });
});
