interface TaskProgressBarProps {
  value: number;
  className?: string;
}

export default function TaskProgressBar({
  value,
  className,
}: TaskProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div className={`flex items-center gap-2 ${className ?? ""}`}>
      <div className="h-[6px] w-20 rounded-full bg-[#E5E7EB]">
        <div
          className="h-full rounded-full bg-[#F97316] transition-all duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>
      <span className="text-xs text-[#6B7280]">{clamped}%</span>
    </div>
  );
}
