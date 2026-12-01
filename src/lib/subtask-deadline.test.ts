import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { SUBTASK_AFTER_PARENT_MESSAGE, formatCalendarDay, subtaskDeadlineError } from "./subtask-deadline";

describe("subtask deadline in the form", () => {
  it("allows a subtask due before or on the parent deadline", () => {
    assert.equal(subtaskDeadlineError("2026-12-08", "2026-12-10"), null);
    assert.equal(subtaskDeadlineError("2026-12-10", "2026-12-10"), null);
  });

  it("refuses a subtask due after the parent, with the required message", () => {
    assert.equal(subtaskDeadlineError("2026-12-12", "2026-12-10"), SUBTASK_AFTER_PARENT_MESSAGE);
    assert.equal(SUBTASK_AFTER_PARENT_MESSAGE, "Subtask deadline cannot be later than the parent task deadline.");
  });

  it("does not check when either deadline is missing", () => {
    assert.equal(subtaskDeadlineError("2026-12-12", null), null);
    assert.equal(subtaskDeadlineError("", "2026-12-10"), null);
  });

  it("compares calendar days, so a timestamp on the parent day is not treated as earlier", () => {
    assert.equal(subtaskDeadlineError("2026-12-10", "2026-12-10T00:00:00.000Z"), null);
    assert.equal(subtaskDeadlineError("2026-12-11", "2026-12-10T23:59:00.000Z"), SUBTASK_AFTER_PARENT_MESSAGE);
  });

  it("formats a calendar day without shifting it by timezone", () => {
    assert.equal(formatCalendarDay("2026-12-10"), "10 Dec 2026");
    assert.equal(formatCalendarDay("2026-01-05"), "5 Jan 2026");
  });
});
