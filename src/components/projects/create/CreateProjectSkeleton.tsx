"use client";

export default function CreateProjectSkeleton() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="relative w-full max-w-[920px] max-h-[90vh] overflow-y-auto rounded-[24px] border border-[#E5E7EB] bg-white shadow-[0_4px_24px_rgba(0,0,0,0.08)]">
        <div className="p-6">
          <div className="mb-5 space-y-2">
            <div className="h-5 w-48 animate-pulse rounded bg-gray-200" />
            <div className="h-3.5 w-64 animate-pulse rounded bg-gray-200" />
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <div className="h-3 w-24 animate-pulse rounded bg-gray-200" />
                  <div className="h-[42px] w-full animate-pulse rounded-[10px] bg-gray-200" />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-4">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <div className="h-3 w-24 animate-pulse rounded bg-gray-200" />
                  <div className="h-[42px] w-full animate-pulse rounded-[10px] bg-gray-200" />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="h-3 w-24 animate-pulse rounded bg-gray-200" />
                <div className="h-[42px] w-full animate-pulse rounded-[10px] bg-gray-200" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-[42px] animate-pulse rounded-[10px] bg-gray-200"
                  />
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <div className="h-3 w-24 animate-pulse rounded bg-gray-200" />
              <div className="flex gap-0 overflow-hidden rounded-xl border border-[#E5E7EB]">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-10 flex-1 animate-pulse bg-gray-200"
                  />
                ))}
              </div>
            </div>
            <div className="h-32 w-full animate-pulse rounded-[10px] border border-[#E5E7EB] bg-gray-200" />
            <div className="h-32 w-full animate-pulse rounded-[10px] border border-[#E5E7EB] bg-gray-200" />
          </div>
        </div>
      </div>
    </div>
  );
}
