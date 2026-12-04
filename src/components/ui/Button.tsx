import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost" | "outline";
  size?: "sm" | "md";
}

export default function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5665F8] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        variant === "primary" && "bg-[#030526] text-white hover:bg-[#1a1d30]",
        variant === "ghost" && "text-[#5F6799] hover:bg-gray-100",
        variant === "outline" &&
          "border border-[#D9DBEA] text-[#5F6799] hover:bg-gray-50",
        size === "sm" && "h-7 px-3 text-xs",
        size === "md" && "h-[38px] px-[18px] text-sm",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
