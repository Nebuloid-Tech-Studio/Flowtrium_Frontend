"use client";

// UNTESTED and NOT MOUNTED. Step 6. Placement when activated: directly above Dashboard, first item in the MAIN
// section of the tenant sidebar (src/components/dashboard/Sidebar.tsx). Not under Work & Time, and not in Settings.

interface RequestFeatureButtonProps {
  onClick: () => void;
  /** Only "NONE" is produced today. "PENDING" is reserved for the request backend. */
  requestStatus?: "NONE" | "PENDING";
}

export default function RequestFeatureButton({ onClick, requestStatus = "NONE" }: RequestFeatureButtonProps) {
  if (requestStatus === "PENDING") {
    return (
      <button
        type="button"
        disabled
        className="mb-3 flex w-full items-center justify-center rounded-lg bg-white/10 px-3 py-2 text-[12px] font-medium text-white/70"
      >
        Request Pending
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-3 flex w-full items-center justify-center rounded-lg bg-[#DC2626] px-3 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#B91C1C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FCA5A5]"
    >
      Request a Feature
    </button>
  );
}
