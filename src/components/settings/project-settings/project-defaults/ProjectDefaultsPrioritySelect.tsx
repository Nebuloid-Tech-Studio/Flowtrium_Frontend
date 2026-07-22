"use client";

interface ProjectDefaultsPrioritySelectProps {
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}

const priorities = [
  { value: "LOW", label: "Low", color: "#22C55E" },
  { value: "MEDIUM", label: "Medium", color: "#F97316" },
  { value: "HIGH", label: "High", color: "#EF4444" },
  { value: "URGENT", label: "Urgent", color: "#DC2626" },
];

export default function ProjectDefaultsPrioritySelect({
  value,
  disabled,
  onChange,
}: ProjectDefaultsPrioritySelectProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor="default-priority"
        className="block text-[13px] font-medium text-[#374151]"
      >
        Default Priority
      </label>
      <div className="relative">
        <select
          id="default-priority"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className="h-[46px] w-full appearance-none rounded-xl border border-[#E5E7EB] bg-white px-4 pr-10 text-[14px] text-[#111827] transition-colors hover:border-[#D1D5DB] focus:border-[#3B82F6] focus:outline-none focus:ring-1 focus:ring-[#3B82F6] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-[#E5E7EB]"
        >
          {priorities.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
          <svg
            className="h-4 w-4 text-[#9CA3AF]"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8.25 15 12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
