"use client";

interface ProjectVisibilityCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  active: boolean;
  disabled: boolean;
  onChange: () => void;
}

export default function ProjectVisibilityCard({
  title,
  description,
  icon,
  active,
  disabled,
  onChange,
}: ProjectVisibilityCardProps) {
  return (
    <div
      className={`flex flex-1 items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${
        active ? "border-[#E5E7EB] bg-white" : "border-[#E5E7EB] bg-[#F9FAFB]"
      }`}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#374151]">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-[#111827]">{title}</p>
        <p className="text-[11px] text-[#6B7280]">{description}</p>
      </div>
      <button
        type="button"
        disabled={disabled}
        onClick={onChange}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
          active ? "bg-[#3B82F6]" : "bg-[#D1D5DB]"
        } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
            active ? "translate-x-[22px]" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}
