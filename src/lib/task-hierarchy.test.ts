import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { notificationTaskPath } from "./notification-link";
import { openableRowProps } from "./row-navigation";
import {
  allListedTasks,
  COLLAPSED,
  HIERARCHY_QUERY,
  matchingTaskCount,
  openParents,
  subtaskFilterKey,
  toggleParent,
  subtaskCountLabel,
  toggleExpanded,
  visibleRows,
} from "./task-hierarchy";

interface Row {
  id: string;
  parentTaskId: string | null;
  children?: Row[];
  isContext?: boolean;
  outsideTab?: boolean;
}

const child = (id: string, parentTaskId: string): Row => ({ id, parentTaskId });
const tree: Row[] = [
  { id: "p1", parentTaskId: null, children: Array.from({ length: 30 }, (_, i) => child(`p1-s${i}`, "p1")) },
  { id: "p2", parentTaskId: null, isContext: true, children: [child("p2-s0", "p2")] },
  { id: "p3", parentTaskId: null, children: [] },
];
const ids = (rows: Array<{ task: Row }>) => rows.map((row) => row.task.id);

describe("what the Tasks page asks for", () => {
  it("is always the hierarchy of parents and subtasks", () => {
    assert.deepEqual(HIERARCHY_QUERY, { type: "ALL", view: "hierarchy" });
  });
});

describe("a subtask whose parent is not open to the person", () => {
  // The server sends it as a row of its own, with nothing about the parent but the id its page address needs.
  const alone: Row = { id: "solo", parentTaskId: "hidden", children: [] };

  it("is listed and counted on its own, with nothing to expand", () => {
    const rows = visibleRows([alone], new Set(["solo", "hidden"]));
    assert.deepEqual(rows.map((r) => [r.task.id, r.depth, r.childCount, r.expanded]), [["solo", 0, 0, false]]);
    assert.equal(matchingTaskCount([alone]), 1);
    assert.deepEqual([...openParents([alone], COLLAPSED, subtaskFilterKey({ search: "solo" }))], []);
  });

  it("still opens its own subtask page", () => {
    assert.equal(
      notificationTaskPath({ taskId: alone.id, parentTaskId: alone.parentTaskId }),
      "/tasks/hidden/subtasks/solo",
    );
  });
});

describe("expanding parents", () => {
  it("starts with every parent collapsed", () => {
    assert.deepEqual(ids(visibleRows(tree, new Set())), ["p1", "p2", "p3"]);
  });

  it("shows all of a parent's subtasks immediately below it, however many", () => {
    const rows = visibleRows(tree, new Set(["p1"]));
    assert.equal(rows.length, 33);
    assert.deepEqual(rows.slice(0, 3).map((r) => [r.task.id, r.depth]), [["p1", 0], ["p1-s0", 1], ["p1-s1", 1]]);
    assert.deepEqual(rows.slice(31).map((r) => r.task.id), ["p2", "p3"]);
    assert.equal(rows.filter((r) => r.isLastChild).map((r) => r.task.id).join(), "p1-s29");
    assert.equal(new Set(ids(rows)).size, rows.length);
  });

  it("opens and closes each parent on its own", () => {
    let expanded = toggleExpanded(new Set<string>(), "p1");
    expanded = toggleExpanded(expanded, "p2");
    assert.deepEqual([...expanded].sort(), ["p1", "p2"]);
    expanded = toggleExpanded(expanded, "p1");
    assert.deepEqual(ids(visibleRows(tree, expanded)), ["p1", "p2", "p2-s0", "p3"]);
  });

  it("offers nothing to expand without subtasks, and none for a flat list", () => {
    assert.equal(visibleRows(tree, new Set(["p3"]))[2].expanded, false);
    assert.equal(visibleRows(tree, new Set())[2].childCount, 0);
    assert.deepEqual(visibleRows([child("flat", "p9")], new Set(["flat"])).map((r) => r.depth), [0]);
  });
});

describe("counts on the page", () => {
  it("finds collapsed subtasks, and does not count a parent shown for context", () => {
    assert.equal(allListedTasks(tree).length, 34);
    assert.equal(matchingTaskCount(tree), 33);
  });

  it("shows the total without filters, even when some subtasks are in the other tab", () => {
    assert.equal(subtaskCountLabel(3, 3), "3 subtasks");
    assert.equal(subtaskCountLabel(1, 3), "3 subtasks");
    assert.equal(subtaskCountLabel(1, 1), "1 subtask");
    assert.equal(subtaskCountLabel(0, 0), null);
  });

  it("says how many match while filters narrow the list", () => {
    assert.equal(subtaskCountLabel(2, 3, true), "2 of 3 subtasks");
    assert.equal(subtaskCountLabel(3, 3, true), "3 subtasks");
  });

  // Mixed work: the completed subtask shows under its ongoing parent without counting as ongoing.
  it("leaves completed subtasks of an ongoing parent out of the Ongoing count", () => {
    const mixed: Row[] = [
      {
        id: "p",
        parentTaskId: null,
        children: [{ ...child("done", "p"), outsideTab: true }, child("open", "p")],
      },
      { id: "q", parentTaskId: null, isContext: true, children: [{ ...child("old", "q"), outsideTab: true }] },
    ];
    assert.equal(matchingTaskCount(mixed), 2);
    assert.deepEqual(ids(visibleRows(mixed, new Set(["p"]))), ["p", "done", "open", "q"]);
  });
});

describe("opening parents for search and filter matches", () => {
  const searching = subtaskFilterKey({ search: "carousel" });
  const open = (state = COLLAPSED, key = searching) => [...openParents(tree, state, key)].sort();

  it("treats search and the narrowing filters as filters, and nothing else", () => {
    assert.equal(subtaskFilterKey({ search: "  ", status: "All" }), null);
    for (const filters of [{ search: "a" }, { priority: "HIGH" }, { departmentId: "3" }, { assigneeId: "7" }, { status: "s-1" }]) {
      assert.notEqual(subtaskFilterKey(filters), null, JSON.stringify(filters));
    }
  });

  it("opens every parent with a match under it", () => {
    assert.deepEqual(open(), ["p1", "p2"]);
    assert.deepEqual(open(COLLAPSED, null), []);
  });

  it("lets one be closed, and opens it again for a different search", () => {
    const closed = toggleParent(COLLAPSED, "p1", searching);
    assert.deepEqual(open(closed), ["p2"]);
    assert.deepEqual(open(closed, subtaskFilterKey({ search: "assets" })), ["p1", "p2"]);
    assert.deepEqual(open(toggleParent(closed, "p1", searching)), ["p1", "p2"]);
  });

  it("returns to what the person had open once the filters are cleared", () => {
    let state = toggleParent(COLLAPSED, "p2", null);
    state = toggleParent(state, "p1", searching);
    assert.deepEqual(open(state, null), ["p2"]);
  });
});

describe("navigation from hierarchy rows", () => {
  const pathOf = (task: Row) => notificationTaskPath({ taskId: task.id, parentTaskId: task.parentTaskId });
  const container = { contains: () => true };

  function press(task: Row, control: object | null) {
    const opened: Array<string | null> = [];
    const props = openableRowProps(() => opened.push(pathOf(task)), () => "");
    props.onClick({ target: { closest: () => control }, currentTarget: container });
    return opened;
  }

  it("opens a parent at its task and a subtask at its own page", () => {
    assert.deepEqual(press(tree[0], null), ["/tasks/p1"]);
    assert.deepEqual(press(tree[0].children![0], null), ["/tasks/p1/subtasks/p1-s0"]);
  });

  it("does not navigate from the expand button or an action button", () => {
    for (const control of [{ name: "chevron" }, { name: "edit" }, { name: "delete" }]) {
      assert.deepEqual(press(tree[0], control), []);
    }
  });

  it("leaves Enter and Space on a button inside the row to the button", () => {
    let opened = 0;
    let prevented = 0;
    const props = openableRowProps(() => opened++, () => "");
    for (const key of ["Enter", " "]) {
      props.onKeyDown({ key, target: { name: "chevron" }, currentTarget: container, preventDefault: () => prevented++ });
    }
    assert.deepEqual([opened, prevented], [0, 0]);
  });
});
