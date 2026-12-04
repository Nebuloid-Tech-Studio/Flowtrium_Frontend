"use client";

import { useEffect, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";

const GAP = 4;
const MARGIN = 8;
const MIN_HEIGHT = 120;

/**
 * A menu placed next to its button and kept inside the viewport. It renders in the page body, so no card or scrolling
 * parent can clip it. It lines up with the button's right edge, moves sideways at a screen edge, opens upwards when there
 * is more room above, and scrolls when neither side can hold it. It closes on Escape, Tab, a press or click anywhere else,
 * and when its button is scrolled or resized out of view.
 */
export default function AnchoredMenu({
  anchorRef,
  label,
  onClose,
  children,
}: {
  anchorRef: RefObject<HTMLButtonElement | null>;
  label: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const menuRef = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;

    function place() {
      const anchor = anchorRef.current?.getBoundingClientRect();
      if (!menu || !anchor) return;
      const viewWidth = document.documentElement.clientWidth;
      const viewHeight = document.documentElement.clientHeight;
      const natural = menu.scrollHeight + menu.offsetHeight - menu.clientHeight;
      const below = viewHeight - MARGIN - GAP - anchor.bottom;
      const above = anchor.top - GAP - MARGIN;
      const upwards = natural > below && above > below;
      const limit = Math.max(upwards ? above : below, Math.min(MIN_HEIGHT, viewHeight - 2 * MARGIN));
      const height = Math.min(natural, limit);
      const top = upwards ? anchor.top - GAP - height : anchor.bottom + GAP;
      const left = anchor.right - menu.offsetWidth;
      menu.style.maxHeight = `${limit}px`;
      menu.style.top = `${Math.max(MARGIN, Math.min(top, viewHeight - MARGIN - height))}px`;
      menu.style.left = `${Math.max(MARGIN, Math.min(left, viewWidth - MARGIN - menu.offsetWidth))}px`;
    }

    function follow() {
      const anchor = anchorRef.current?.getBoundingClientRect();
      const { clientWidth, clientHeight } = document.documentElement;
      const visible = anchor && anchor.bottom > 0 && anchor.top < clientHeight && anchor.right > 0 && anchor.left < clientWidth;
      if (visible) place();
      else close.current();
    }

    function handleOutside(event: Event) {
      const target = event.target as Node;
      // The button closes the menu with its own click.
      if (!menu?.contains(target) && !anchorRef.current?.contains(target)) close.current();
    }

    place();
    menu.querySelector<HTMLElement>('[role="menuitem"]')?.focus({ preventScroll: true });
    window.addEventListener("resize", follow);
    // Captured, so scrolling any parent of the button moves the menu with it.
    window.addEventListener("scroll", follow, true);
    // On the window, ahead of any page handler that stops the event. Assistive technology can send a click with no press.
    window.addEventListener("pointerdown", handleOutside, true);
    window.addEventListener("click", handleOutside, true);
    return () => {
      window.removeEventListener("resize", follow);
      window.removeEventListener("scroll", follow, true);
      window.removeEventListener("pointerdown", handleOutside, true);
      window.removeEventListener("click", handleOutside, true);
    };
  }, [anchorRef]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" || event.key === "Tab") {
      // Tab continues from the button, as if the menu sat next to it in the page.
      if (event.key === "Escape") event.preventDefault();
      event.stopPropagation();
      anchorRef.current?.focus();
      onClose();
      return;
    }
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    if (items.length === 0) return;
    const current = items.indexOf(document.activeElement as HTMLElement);
    let next: number;
    if (event.key === "ArrowDown") next = (current + 1) % items.length;
    else if (event.key === "ArrowUp") next = current <= 0 ? items.length - 1 : current - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = items.length - 1;
    else return;
    event.preventDefault();
    items[next].focus();
  }

  return createPortal(
    <div
      ref={menuRef}
      role="menu"
      aria-label={label}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="fixed left-0 top-0 z-50 w-64 max-w-[calc(100vw-1rem)] overflow-y-auto rounded-lg border border-[#E5E7EB] bg-white p-1 shadow-lg outline-none"
    >
      {children}
    </div>,
    document.body,
  );
}
