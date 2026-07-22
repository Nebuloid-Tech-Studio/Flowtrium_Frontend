"use client";

interface UserFormInputProps {
  label: string;
  required?: boolean;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
  type?: string;
}

export default function UserFormInput({
  label,
  required,
  placeholder,
  value,
  onChange,
  error,
  disabled,
  type = "text",
}: UserFormInputProps) {
  return (
    <div className="flex flex-col">
      <label className="mb-[6px] text-[13px] font-medium text-[#374151]">
        {label}
        {required && <span className="ml-[2px] text-[#EF4444]">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-[13px] text-[#111827] outline-none transition-colors ${
          disabled
            ? "cursor-not-allowed border-[#D8DCE8] bg-[#F9FAFB] text-[#9CA3AF]"
            : error
              ? "border-[#EF4444] focus:border-[#EF4444]"
              : "border-[#b8bdf8] focus:border-[#5665F8]"
        }`}
      />
      {error && (
        <p className="mt-1 text-[12px] text-[#EF4444]">{error}</p>
      )}
    </div>
  );
}
