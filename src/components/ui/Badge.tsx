import { cn } from "@/lib/utils";

interface BadgeProps {
  variant:
    | "success"
    | "warning"
    | "danger"
    | "info"
    | "high"
    | "medium"
    | "low";
  children: React.ReactNode;
}

const variantStyles: Record<string, string> = {
  success: "bg-[#22C55E1A] text-[#22C55E]",
  warning: "bg-[#F59E0B1A] text-[#F59E0B]",
  danger: "bg-[#EF44441A] text-[#EF4444]",
  info: "bg-[#3B82F61A] text-[#3B82F6]",
  high: "bg-[#EF44441A] text-[#EF4444]",
  medium: "bg-[#F59E0B1A] text-[#F59E0B]",
  low: "bg-[#22C55E1A] text-[#22C55E]",
};

export default function Badge({ variant, children }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium",
        variantStyles[variant],
      )}
    >
      {children}
    </span>
  );
}
