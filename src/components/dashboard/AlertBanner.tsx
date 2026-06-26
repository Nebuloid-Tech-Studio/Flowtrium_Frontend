import { AlertTriangle } from "lucide-react";
import Button from "@/components/ui/Button";

export default function AlertBanner() {
  return (
    <div className="mb-4 flex h-[56px] items-center gap-3 rounded-xl border border-[#FFD2CC] bg-[#FFE3E0] px-4">
      <AlertTriangle className="h-5 w-5 shrink-0 text-[#EF4444]" />
      <div className="flex-1">
        <h3 className="text-[13px] font-semibold text-[#EF4444]">
          Critical Alert: 3 Projects Delayed
        </h3>
        <p className="text-[11px] text-[#EF4444]/80">
          Project Alpha, Retail UI and 2 others missed milestones.
        </p>
      </div>
      <Button className="shrink-0 bg-white text-[#EF4444] hover:bg-white/90 shadow-sm border border-[#FFD2CC]">
        Review
      </Button>
    </div>
  );
}
