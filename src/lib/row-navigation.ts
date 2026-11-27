/**
 * Whole-row navigation (subtask and project rows), without stealing clicks from the controls inside the row.
 *
 * A click opens the row only when it did not land on a control (a button, link, form field, menu or checkbox) that sits
 * inside the row. Those controls keep their own behaviour. A keypress opens the row only when the row itself has focus,
 * so Enter or Space on a button inside the row never opens the subtask.
 */
export const ROW_CONTROL_SELECTOR = [
  "a",
  "button",
  "input",
  "select",
  "textarea",
  "label",
  "summary",
  "[role='button']",
  "[role='link']",
  "[role='menu']",
  "[role='menuitem']",
  "[role='checkbox']",
  "[role='switch']",
  "[data-row-ignore]",
].join(", ");

interface ClosestCapable {
  closest(selector: string): unknown;
}

interface RowLike {
  contains(node: unknown): boolean;
}

interface RowClickEvent {
  target: unknown;
  currentTarget: RowLike & object;
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
}

interface RowKeyEvent {
  key: string;
  target: unknown;
  currentTarget: object;
  preventDefault(): void;
}

const selectionInWindow = () => (typeof window === "undefined" ? "" : window.getSelection()?.toString() ?? "");

/**
 * The props that make a whole row open something. Controls inside the row keep their own behaviour; selecting text, or a
 * click with a modifier key, is not a request to leave the page.
 */
export function openableRowProps(open: () => void, selectedText: () => string = selectionInWindow) {
  return {
    tabIndex: 0,
    onClick(event: RowClickEvent) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (selectedText()) return;
      if (shouldOpenFromRowClick({ target: event.target, row: event.currentTarget })) open();
    },
    onKeyDown(event: RowKeyEvent) {
      if (shouldOpenFromRowKey({ key: event.key, target: event.target, row: event.currentTarget })) {
        event.preventDefault();
        open();
      }
    },
  };
}

/** True when the event target is, or sits inside, a control that belongs to this row. */
export function isInsideRowControl(target: unknown, row: RowLike & object): boolean {
  if (!target || typeof (target as ClosestCapable).closest !== "function") return false;
  const control = (target as ClosestCapable).closest(ROW_CONTROL_SELECTOR);
  return !!control && control !== row && row.contains(control);
}

export function shouldOpenFromRowClick(event: { target: unknown; row: RowLike & object }): boolean {
  return !isInsideRowControl(event.target, event.row);
}

export function shouldOpenFromRowKey(event: { key: string; target: unknown; row: object }): boolean {
  const opens = event.key === "Enter" || event.key === " ";
  return opens && event.target === event.row;
}
