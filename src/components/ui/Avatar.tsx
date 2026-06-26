import { cn } from "@/lib/utils";

interface AvatarProps {
  initials: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "h-7 w-7 text-[10px]",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
};

export default function Avatar({
  initials,
  className,
  size = "md",
}: AvatarProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full bg-[#ADB3DF] font-semibold text-[#080D69]",
        sizeClasses[size],
        className,
      )}
    >
      {initials}
    </div>
  );
}
