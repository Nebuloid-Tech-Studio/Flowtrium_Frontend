/** Shown for a notification that arrives without a message. It states nothing about what happened. */
export const NO_DETAILS = "No further details are available for this notification.";

/**
 * The message shown under a notification's title. The server words every notification. The one exception is something
 * the reader can no longer open: it arrives with no message, and none is made up for it.
 */
export function displayMessage(item: { message?: string | null; available?: boolean }): string | null {
  const text = item.message?.trim();
  if (text) return text;
  return item.available === false ? null : NO_DETAILS;
}
