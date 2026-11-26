import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isWorkingNow, shiftDateInput } from "./tracking-presence";

// Regression: an unclosed session with a stopped heartbeat was counted as Working, and a person whose live session began
// near midnight was missing from Activity Tracking.
describe("Activity Tracking: who is working now", () => {
  it("counts an open session with a fresh heartbeat as working", () => {
    assert.equal(isWorkingNow({ endedAt: null, heartbeatFresh: true }), true);
  });

  it("does not count an open session whose heartbeat is stale, even though it has no end time", () => {
    assert.equal(isWorkingNow({ endedAt: null, heartbeatFresh: false }), false);
  });

  it("does not count a session WorkZen did not confirm as fresh", () => {
    assert.equal(isWorkingNow({ endedAt: null }), false);
  });

  it("does not count a session that has ended", () => {
    assert.equal(isWorkingNow({ endedAt: "2026-11-27T09:00:00.000Z", heartbeatFresh: true }), false);
  });
});

describe("Activity Tracking: the date window", () => {
  it("moves a date forward and backward across month and year boundaries", () => {
    assert.equal(shiftDateInput("2026-01-31", 1), "2026-02-01");
    assert.equal(shiftDateInput("2026-03-01", -1), "2026-02-28");
    assert.equal(shiftDateInput("2026-12-31", 1), "2027-01-01");
    assert.equal(shiftDateInput("2026-11-27", 0), "2026-11-27");
  });
});
