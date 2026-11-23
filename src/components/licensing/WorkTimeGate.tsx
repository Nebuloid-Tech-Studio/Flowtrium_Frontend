"use client";

import { AlertTriangle, Loader2, Lock, RefreshCw } from "lucide-react";
import { type ReactNode, useState } from "react";
import RequestWorkZenAccessModal from "@/components/licensing/RequestWorkZenAccessModal";
import Button from "@/components/ui/Button";
import { useWorkzenLicense } from "@/hooks/use-workzen-license";

// UNTESTED. Wraps the WorkZen-backed pages (Attendance, My Attendance, My Leaves, Holiday Calendar, Corrections,
// Team Attendance Reports) so a typed URL cannot show them to an organization that is not licensed.
//
//   off / enabled   draw the page, exactly as before
//   loading         draw a placeholder; the page and its requests do not start
//   unavailable     "could not verify your plan" with Try again; the page does not draw
//   disabled        "not included in your plan"; the page does not draw
//
// This hides the screen. It is not security: the server rejects the WorkZen API calls for an unlicensed organization.

export default function WorkTimeGate({ children }: { children: ReactNode }) {
  const { status, role, retry } = useWorkzenLicense();
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  if (status === "off" || status === "enabled") return <>{children}</>;

  if (status === "loading") {
    return (
      <div role="status" aria-busy="true" className="flex min-h-[240px] items-center justify-center">
        <div className="flex items-center gap-2 text-[13px] text-[#5F6799]">
          <Loader2 className="h-4 w-4 animate-spin" />
          Checking your plan…
        </div>
      </div>
    );
  }

  if (status === "unavailable") {
    return (
      <div className="flex min-h-[240px] items-center justify-center p-4">
        <div role="alert" className="w-full max-w-[440px] rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-6 text-center">
          <AlertTriangle className="mx-auto h-6 w-6 text-[#B45309]" />
          <h2 className="mt-3 text-[15px] font-semibold text-[#92400E]">We couldn&apos;t verify your plan</h2>
          <p className="mt-1 text-[13px] text-[#92400E]">
            This section needs a plan check that isn&apos;t available right now. Nothing has been changed. Please try again.
          </p>
          <Button variant="outline" size="sm" className="mt-4 gap-2" onClick={retry}>
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </Button>
        </div>
      </div>
    );
  }

  const isOwner = role === "OWNER";
  return (
    <div className="flex min-h-[240px] items-center justify-center p-4">
      <div className="w-full max-w-[460px] rounded-xl border border-[#D9DBEA] bg-white p-6 text-center">
        <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F7FF] text-[#080D69]">
          <Lock className="h-4 w-4" />
        </span>
        <h2 className="mt-3 text-[15px] font-semibold text-[#080D69]">Not included in your plan</h2>
        <p className="mt-1 text-[13px] text-[#5F6799]">
          WorkZen + Attendance (attendance, leaves, holidays, corrections and team reports) is an add-on that your
          organization doesn&apos;t have yet. Your Flowtrium Core features are not affected.
        </p>
        {isOwner ? (
          <Button size="sm" className="mt-4" onClick={() => setUpgradeOpen(true)}>
            Upgrade Plan
          </Button>
        ) : (
          <p className="mt-4 text-[12px] text-[#5F6799]">Ask your organization&apos;s Owner to request the upgrade.</p>
        )}
      </div>
      {upgradeOpen && <RequestWorkZenAccessModal canRequest={isOwner} onClose={() => setUpgradeOpen(false)} />}
    </div>
  );
}
