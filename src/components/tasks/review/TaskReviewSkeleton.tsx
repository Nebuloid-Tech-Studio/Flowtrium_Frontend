"use client";

export default function TaskReviewSkeleton() {
  return (
    <div role="status" aria-label="Loading task details" className="space-y-6 animate-pulse">
      {/* Header skeleton */}
      <div className="space-y-3">
        <div className="h-4 w-32 rounded bg-gray-200" />
        <div className="h-7 w-64 rounded bg-gray-200" />
        <div className="h-4 w-80 rounded bg-gray-200" />
        <div className="flex gap-2">
          <div className="h-5 w-20 rounded-full bg-gray-200" />
          <div className="h-5 w-24 rounded-full bg-gray-200" />
          <div className="h-5 w-28 rounded-full bg-gray-200" />
        </div>
      </div>

      {/* Timeline skeleton */}
      <div className="rounded-xl border border-[#D9DBEA] bg-white p-5">
        <div className="h-4 w-28 rounded bg-gray-200 mb-4" />
        <div className="flex justify-between">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <div className="h-7 w-7 rounded-full bg-gray-200" />
              <div className="h-3 w-16 rounded bg-gray-200" />
              <div className="h-2 w-12 rounded bg-gray-200" />
            </div>
          ))}
        </div>
      </div>

      {/* Two-column skeleton */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Description */}
          <div className="rounded-xl border border-[#D9DBEA] bg-white p-5">
            <div className="h-4 w-32 rounded bg-gray-200 mb-3" />
            <div className="space-y-2">
              <div className="h-3 w-full rounded bg-gray-200" />
              <div className="h-3 w-3/4 rounded bg-gray-200" />
              <div className="h-3 w-1/2 rounded bg-gray-200" />
            </div>
          </div>
          {/* Activity */}
          <div className="rounded-xl border border-[#D9DBEA] bg-white p-5">
            <div className="h-4 w-32 rounded bg-gray-200 mb-4" />
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex gap-3">
                  <div className="h-7 w-7 rounded-full bg-gray-200" />
                  <div className="flex-1 space-y-1">
                    <div className="h-3 w-48 rounded bg-gray-200" />
                    <div className="h-2 w-20 rounded bg-gray-200" />
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* Design previews */}
          <div className="rounded-xl border border-[#D9DBEA] bg-white p-5">
            <div className="h-4 w-32 rounded bg-gray-200 mb-4" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="aspect-video rounded-lg bg-gray-200" />
              ))}
            </div>
          </div>
        </div>
        <div className="space-y-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl border border-[#D9DBEA] bg-white p-5"
            >
              <div className="h-4 w-24 rounded bg-gray-200 mb-3" />
              <div className="space-y-2">
                <div className="h-3 w-full rounded bg-gray-200" />
                <div className="h-3 w-2/3 rounded bg-gray-200" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
