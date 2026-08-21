"use client";

import { AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import type { DashboardAlerts } from "@/types/dashboard";

export default function AlertBanner({
  alerts,
}: {
  alerts: DashboardAlerts;
}) {
  const router = useRouter();
  if (!alerts.hasAlerts || !alerts.primary) return null;
  const alert = alerts.primary;
  return (
    <div className="mb-4 flex h-[56px] items-center gap-3 rounded-xl border border-[#FFD2CC] bg-[#FFE3E0] px-4">
      <AlertTriangle className="h-5 w-5 shrink-0 text-[#EF4444]" />
      <div className="flex-1 min-w-0">
        <h3 className="truncate text-[13px] font-semibold text-[#EF4444]">
          {alert.title}
        </h3>
        <p className="truncate text-[11px] text-[#EF4444]/80">{alert.message}</p>
      </div>
      <Button
        className="shrink-0 bg-white text-[#EF4444] hover:bg-white/90 shadow-sm border border-[#FFD2CC]"
        onClick={() => {
          if (alert.href) router.push(alert.href);
        }}
      >
        Review
      </Button>
    </div>
  );
}