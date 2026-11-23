"use client";

import { AlertTriangle, Loader2, Lock, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import Button from "@/components/ui/Button";
import { useTrackingAccess } from "@/hooks/use-tracking-access";

// UNTESTED. Wraps the Tracking page so a typed URL cannot show it to anyone the server has not cleared. This only
// decides what to draw; the Tracking API routes are protected on the server by requireTrackingAccess.
//
//   allowed       draw the page
//   loading       placeholder; the page and its requests do not start
//   unavailable   "could not verify" with Try again; the page does not draw
//   denied        "not available"; the page does not draw

export default function TrackingGate({ children }: { children: ReactNode }) {
  const { status, retry } = useTrackingAccess();

  if (status === "allowed") return <>{children}</>;

  if (status === "loading") {
    return (
      <div role="status" aria-busy="true" className="flex min-h-[240px] items-center justify-center">
        <div className="flex items-center gap-2 text-[13px] text-[#5F6799]">
          <Loader2 className="h-4 w-4 animate-spin" />
          Checking access…
        </div>
      </div>
    );
  }

  if (status === "unavailable") {
    return (
      <div className="flex min-h-[240px] items-center justify-center p-4">
        <div role="alert" className="w-full max-w-[440px] rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-6 text-center">
          <AlertTriangle className="mx-auto h-6 w-6 text-[#B45309]" />
          <h2 className="mt-3 text-[15px] font-semibold text-[#92400E]">We couldn&apos;t verify your access</h2>
          <p className="mt-1 text-[13px] text-[#92400E]">
            Tracking needs an access check that isn&apos;t available right now. Nothing has been changed. Please try again.
          </p>
          <Button variant="outline" size="sm" className="mt-4 gap-2" onClick={retry}>
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[240px] items-center justify-center p-4">
      <div className="w-full max-w-[460px] rounded-xl border border-[#D9DBEA] bg-white p-6 text-center">
        <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F7FF] text-[#080D69]">
          <Lock className="h-4 w-4" />
        </span>
        <h2 className="mt-3 text-[15px] font-semibold text-[#080D69]">Tracking isn&apos;t available</h2>
        <p className="mt-1 text-[13px] text-[#5F6799]">
          Tracking is available to the Owner of an organization with WorkZen + Attendance, when it is switched on for
          that organization. Your other features are not affected.
        </p>
      </div>
    </div>
  );
}
