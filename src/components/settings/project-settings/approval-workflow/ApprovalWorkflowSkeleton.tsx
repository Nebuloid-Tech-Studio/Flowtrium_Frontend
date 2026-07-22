"use client";

export default function ApprovalWorkflowSkeleton() {
  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-6">
      <div className="animate-pulse space-y-6">
        <div className="space-y-2">
          <div className="h-5 w-44 rounded bg-gray-200" />
          <div className="h-4 w-64 rounded bg-gray-200" />
        </div>
        <div className="flex gap-5">
          <div className="flex-1 space-y-0">
            {["row-1", "row-2", "row-3", "row-4"].map((key) => (
              <div
                key={key}
                className="flex h-[52px] items-center gap-3 border-b border-[#E5E7EB] last:border-b-0"
              >
                <div className="h-6 w-6 rounded-full bg-gray-200" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-48 rounded bg-gray-200" />
                  <div className="h-3 w-64 rounded bg-gray-200" />
                </div>
                <div className="h-6 w-10 rounded-full bg-gray-200" />
              </div>
            ))}
          </div>
          <div className="w-[240px] shrink-0 space-y-3">
            <div className="h-4 w-40 rounded bg-gray-200" />
            {["preview-1", "preview-2", "preview-3"].map((key) => (
              <div key={key} className="space-y-1.5">
                <div className="h-3 w-32 rounded bg-gray-200" />
                <div className="h-2.5 w-40 rounded bg-gray-200" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
