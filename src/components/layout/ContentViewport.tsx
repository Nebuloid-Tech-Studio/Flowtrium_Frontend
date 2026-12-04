"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";

// Scroll offsets only; never cache task content, permissions, or credentials.
const positions = new Map<string, number>();

export default function ContentViewport({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const target = positions.get(pathname) ?? 0;
    let restoring = target > 0;
    const restore = () => {
      if (!restoring) return;
      element.scrollTop = target;
      if (Math.abs(element.scrollTop - target) < 1) { restoring = false; observer.disconnect(); }
    };
    const observer = new ResizeObserver(restore);
    const content = element.firstElementChild;
    if (restoring && content) observer.observe(content);
    if (restoring) restore(); else element.scrollTop = 0;
    const stopRestoring = () => { restoring = false; observer.disconnect(); };
    const remember = () => {
      if (restoring) return;
      if (positions.size > 100) positions.delete(positions.keys().next().value!);
      positions.set(pathname, element.scrollTop);
    };
    element.addEventListener("scroll", remember, { passive: true });
    element.addEventListener("wheel", stopRestoring, { passive: true });
    element.addEventListener("touchstart", stopRestoring, { passive: true });
    element.addEventListener("keydown", stopRestoring);
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", remember);
      element.removeEventListener("wheel", stopRestoring);
      element.removeEventListener("touchstart", stopRestoring);
      element.removeEventListener("keydown", stopRestoring);
    };
  }, [pathname]);
  return <main ref={ref} className="min-w-0 flex-1 overflow-auto">{children}</main>;
}
