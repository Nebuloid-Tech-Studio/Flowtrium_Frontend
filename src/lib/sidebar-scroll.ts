/**
 * Where the sidebar menu should be scrolled back to after it mounts.
 *
 * Each section of the app has its own layout, so moving between sections mounts a new sidebar. The position the menu
 * was left at is kept outside the component, and this decides whether to put it back.
 *
 * Returns the offset to apply, or null when nothing should change: nothing was remembered, the menu already sits there,
 * or it is not yet tall enough to show that far (its items can arrive after the first render, and a restore that is too
 * early would be clamped to the top).
 */
export interface SidebarScrollMetrics {
  scrollHeight: number;
  clientHeight: number;
  scrollTop: number;
}

export function sidebarScrollToRestore(remembered: number, metrics: SidebarScrollMetrics): number | null {
  if (!(remembered > 0)) return null;
  if (metrics.scrollTop === remembered) return null;
  const maxScroll = metrics.scrollHeight - metrics.clientHeight;
  if (remembered > maxScroll) return null;
  return remembered;
}
