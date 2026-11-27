import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { openableRowProps, shouldOpenFromRowClick, shouldOpenFromRowKey } from "./row-navigation";

// Regression: only the eye icon opened a subtask. Clicking the row must open it, while the controls inside the row keep
// their own behaviour, and the keyboard opens the row only when the row itself has focus.

// A minimal stand-in for a DOM element inside a row. `closest` finds a control (or nothing) for the element.
function element(control: unknown | null) {
  return { closest: () => control };
}

const row = {
  contains: (node: unknown) => node !== null && node !== undefined && node !== "outside",
};

describe("row click", () => {
  it("opens the subtask when the click lands on its title or empty space", () => {
    assert.equal(shouldOpenFromRowClick({ target: element(null), row }), true);
  });

  it("leaves the eye, edit and delete buttons to do their own job", () => {
    const eyeButton = { tag: "button" };
    assert.equal(shouldOpenFromRowClick({ target: element(eyeButton), row }), false);
  });

  it("leaves form fields, checkboxes and menus inside the row alone", () => {
    assert.equal(shouldOpenFromRowClick({ target: element({ tag: "select" }), row }), false);
    assert.equal(shouldOpenFromRowClick({ target: element({ tag: "input" }), row }), false);
    assert.equal(shouldOpenFromRowClick({ target: element({ tag: "div", role: "menu" }), row }), false);
  });

  it("does not treat a control that is not inside the row as this row's control", () => {
    assert.equal(shouldOpenFromRowClick({ target: element("outside"), row }), true);
  });

  it("ignores a target that cannot be searched", () => {
    assert.equal(shouldOpenFromRowClick({ target: null, row }), true);
  });
});

describe("an openable row, as used by the task, subtask and project lists", () => {
  function opened(selected = "") {
    let times = 0;
    const props = openableRowProps(() => {
      times += 1;
    }, () => selected);
    return { props, times: () => times };
  }
  const click = (control: unknown, keys: Record<string, boolean> = {}) => ({
    target: element(control),
    currentTarget: row,
    ...keys,
  });

  it("opens once on a click on the row, and is reachable by keyboard", () => {
    const state = opened();
    state.props.onClick(click(null));
    assert.equal(state.times(), 1);
    assert.equal(state.props.tabIndex, 0);
  });

  it("stays put for action buttons, dropdowns and links", () => {
    for (const tag of ["button", "select", "a", "input"]) {
      const state = opened();
      state.props.onClick(click({ tag }));
      assert.equal(state.times(), 0, tag);
    }
  });

  it("stays put while text is selected, and for modified clicks", () => {
    const selecting = opened("some words");
    selecting.props.onClick(click(null));
    assert.equal(selecting.times(), 0);
    for (const key of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) {
      const state = opened();
      state.props.onClick(click(null, { [key]: true }));
      assert.equal(state.times(), 0, key);
    }
  });

  it("opens on Enter from the row itself and stops the page scrolling", () => {
    const state = opened();
    let prevented = false;
    const self = {};
    state.props.onKeyDown({
      key: " ",
      target: self,
      currentTarget: self,
      preventDefault: () => {
        prevented = true;
      },
    });
    assert.equal(state.times(), 1);
    assert.equal(prevented, true);
  });
});

describe("row keyboard", () => {
  const self = { name: "row" };

  it("opens the subtask on Enter or Space when the row itself has focus", () => {
    assert.equal(shouldOpenFromRowKey({ key: "Enter", target: self, row: self }), true);
    assert.equal(shouldOpenFromRowKey({ key: " ", target: self, row: self }), true);
  });

  it("does not open the subtask from a control inside the row", () => {
    const eyeButton = { name: "eye" };
    assert.equal(shouldOpenFromRowKey({ key: "Enter", target: eyeButton, row: self }), false);
    assert.equal(shouldOpenFromRowKey({ key: " ", target: eyeButton, row: self }), false);
  });

  it("ignores other keys", () => {
    assert.equal(shouldOpenFromRowKey({ key: "Tab", target: self, row: self }), false);
  });
});
