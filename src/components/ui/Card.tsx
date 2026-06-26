import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export default function Card({ children, className, style }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-[#D9DBEA] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)]",
        className,
      )}
      style={style}
    >
      {children}
    </div>
  );
}
