import { displayMessage } from "../../lib/notification-content";

interface Props {
  item: { title: string; message: string | null; read: boolean; available?: boolean };
  /** A short-lived preview such as the pop-up: long text is cut after a few lines. The full page shows all of it. */
  preview?: boolean;
}

// Long words, file names and links break rather than overflow.
const WRAP = "break-words [overflow-wrap:anywhere]";

/** A notification's title and message, the same wherever it is listed. Both are rendered as plain text. */
export default function NotificationText({ item, preview = false }: Props) {
  const message = displayMessage(item);
  // A clamp sets its own display, so "block" is used only where nothing is cut.
  const titleLines = preview ? "line-clamp-2" : "block";
  const messageLines = preview ? "line-clamp-3" : "block";
  return (
    <>
      <span
        className={`${titleLines} ${WRAP} text-[13px] text-[#111827] ${item.read ? "font-medium" : "font-semibold"}`}
      >
        {item.title}
      </span>
      {message && <span className={`mt-0.5 ${messageLines} ${WRAP} text-[12px] text-[#4B5563]`}>{message}</span>}
    </>
  );
}
