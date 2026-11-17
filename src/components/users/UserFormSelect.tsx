"use client";

interface SelectOption {
  value: number | string;
  label: string;
}

interface UserFormSelectProps {
  label: string;
  required?: boolean;
  placeholder?: string;
  options: SelectOption[];
  value: number | string;
  onChange: (value: number | string) => void;
  error?: string;
  loading?: boolean;
  /** Locks the choice; `hint` says why. */
  disabled?: boolean;
  hint?: string;
}

export default function UserFormSelect({
  label,
  required,
  placeholder = "Select...",
  options,
  value,
  onChange,
  error,
  loading,
  disabled = false,
  hint,
}: UserFormSelectProps) {
  return (
    <div className="flex flex-col">
      <label className="mb-[6px] text-[13px] font-medium text-[#374151]">
        {label}
        {required && <span className="ml-[2px] text-[#EF4444]">*</span>}
      </label>
      {loading ? (
        <div className="h-[42px] w-full animate-pulse rounded-[10px] border border-[#E5E7EB] bg-[#F9FAFB]" />
      ) : (
        <select
          value={value}
          disabled={disabled}
          onChange={(e) => {
            const val = e.target.value;
            onChange(val === "" ? "" : Number(val) || val);
          }}
          className={`h-[42px] w-full appearance-none rounded-[10px] border bg-white px-3 text-[13px] text-[#111827] outline-none transition-colors ${
            error
              ? "border-[#EF4444] focus:border-[#EF4444]"
              : "border-[#b8bdf8] focus:border-[#5665F8]"
          } disabled:cursor-not-allowed disabled:bg-[#F9FAFB] disabled:text-[#6B7280]`}
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
            backgroundRepeat: "no-repeat",
            backgroundPosition: "right 12px center",
          }}
        >
          <option value="">{placeholder}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}
      {error && (
        <p className="mt-1 text-[12px] text-[#EF4444]">{error}</p>
      )}
      {!error && hint && <p className="mt-1 text-[12px] text-[#6B7280]">{hint}</p>}
    </div>
  );
}
