"use client";

import PageHeader from "@/components/navigation/PageHeader";
import ActivityTrackingPanel from "@/components/tracking/ActivityTrackingPanel";
import LiveScreensPanel from "@/components/tracking/LiveScreensPanel";

// UNTESTED. Owner-only Tracking page, drawn only after TrackingGate (in layout.tsx) has the server's approval.
// Both sections share the same Tracking permission.

export default function TrackingPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Tracking"
        subtitle="See who is clocked in and how much idle time WorkZen has recorded today."
      />

      <section aria-labelledby="activity-tracking-heading" className="space-y-3">
        <h2 id="activity-tracking-heading" className="text-[15px] font-semibold text-[#111827]">
          Activity Tracking
        </h2>
        <ActivityTrackingPanel />
      </section>

      <section aria-labelledby="live-screens-heading" className="space-y-3">
        <h2 id="live-screens-heading" className="text-[15px] font-semibold text-[#111827]">
          Live Screens
        </h2>
        <LiveScreensPanel />
      </section>
    </div>
  );
}
