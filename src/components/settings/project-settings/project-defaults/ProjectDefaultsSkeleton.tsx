"use client";

export default function ProjectDefaultsSkeleton() {
  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-6">
      <div className="animate-pulse space-y-6">
        <div className="space-y-2">
          <div className="h-5 w-44 rounded bg-gray-200" />
          <div className="h-4 w-64 rounded bg-gray-200" />
        </div>

        <div className="grid grid-cols-2 gap-5">
          <div className="space-y-2">
            <div className="h-4 w-32 rounded bg-gray-200" />
            <div className="h-[46px] w-full rounded-xl bg-gray-200" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-44 rounded bg-gray-200" />
            <div className="h-[46px] w-full rounded-xl bg-gray-200" />
          </div>
        </div>

        <div className="space-y-2">
          <div className="h-4 w-28 rounded bg-gray-200" />
          <div className="h-[46px] w-full rounded-xl bg-gray-200" />
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="h-4 w-48 rounded bg-gray-200" />
            <div className="h-3 w-64 rounded bg-gray-200" />
          </div>
          <div className="flex gap-3">
            {["v1", "v2", "v3"].map((key) => (
              <div
                key={key}
                className="flex flex-1 items-center gap-3 rounded-xl border border-[#E5E7EB] p-4"
              >
                <div className="h-10 w-10 rounded-lg bg-gray-200" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-24 rounded bg-gray-200" />
                  <div className="h-3 w-36 rounded bg-gray-200" />
                </div>
                <div className="h-6 w-11 rounded-full bg-gray-200" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
