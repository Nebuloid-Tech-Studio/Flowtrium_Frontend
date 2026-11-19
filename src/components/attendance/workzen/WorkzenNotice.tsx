"use client";

import { AlertTriangle, Plug } from "lucide-react";
import Link from "next/link";
import { WorkzenRequestError } from "@/types/workzen-attendance";

interface Props {
  error: unknown;
  isOwner: boolean;
}

interface Copy {
  title: string;
  body: string;
  connect?: boolean;
}

/** Each WorkZen failure code gets its own message, so "not connected" is never shown as "no data". */
function copyFor(code: string, isOwner: boolean): Copy {
  const ownerAction = isOwner
    ? " Connect or reconnect WorkZen in Settings, then refresh."
    : " Ask an Owner to check the WorkZen connection.";
  switch (code) {
    case "not_connected":
      return {
        title: "WorkZen is not connected",
        body: isOwner
          ? "Connect WorkZen in Settings to load attendance records. Nothing is shown until it is connected."
          : "Attendance records come from WorkZen, which is not connected for this organization yet. Ask an Owner to connect it.",
        connect: isOwner,
      };
    case "reauth_required":
      return {
        title: "WorkZen authorisation has expired",
        body: `The WorkZen connection must be authorised again, so attendance cannot be loaded.${ownerAction}`,
        connect: isOwner,
      };
    case "insufficient_scope":
      return {
        title: "WorkZen permission is missing",
        body: `The WorkZen connection does not allow reading attendance.${ownerAction}`,
        connect: isOwner,
      };
    case "rate_limited":
      return {
        title: "WorkZen is busy",
        body: "Too many requests were sent to WorkZen. Wait a minute, then refresh.",
      };
    case "provider_unavailable":
    case "network":
      return {
        title: "WorkZen could not be reached",
        body: "Attendance data is unavailable right now. Nothing has been recorded as absent. Try again shortly.",
      };
    case "client_rejected":
      return {
        title: "WorkZen rejected this connection",
        body: `WorkZen no longer accepts this integration client.${ownerAction}`,
        connect: isOwner,
      };
    default:
      return {
        title: "Attendance could not be loaded",
        body: "An unexpected error came back from WorkZen. Try again in a moment.",
      };
  }
}

export default function WorkzenNotice({ error, isOwner }: Props) {
  const code =
    error instanceof WorkzenRequestError ? error.code : "provider_error";
  const copy = copyFor(code, isOwner);
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" />
        <div>
          <p className="text-[14px] font-semibold text-[#92400E]">
            {copy.title}
          </p>
          <p className="mt-1 text-[13px] text-[#78350F]">{copy.body}</p>
        </div>
      </div>
      {copy.connect && (
        <Link
          href="/settings/integrations"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#030526] px-3 py-2 text-[13px] font-medium text-white"
        >
          <Plug className="h-4 w-4" />
          Open integrations
        </Link>
      )}
    </div>
  );
}
