"use client";

import { Monitor } from "lucide-react";

// UNTESTED. Live Screens is not connected yet, and this panel says so. It makes no request, shows no screens and shows
// no placeholder employees. Live screen viewing needs a separate, approved integration with WorkZen's live-view
// service (including employee notice and audit); until then there is nothing real to display.

export default function LiveScreensPanel() {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-dashed border-[#D1D5DB] bg-white px-4 py-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F3F4F6]">
        <Monitor className="h-4 w-4 text-[#6B7280]" />
      </div>
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-[#111827]">Live screens are not connected yet</p>
        <p className="mt-0.5 text-[12px] leading-5 text-[#6B7280]">
          Live screen viewing is not available in Flowtrium yet, so no employee screens are shown here. Nothing is
          recorded, stored or streamed. Activity Tracking above is real WorkZen data.
        </p>
      </div>
    </div>
  );
}
