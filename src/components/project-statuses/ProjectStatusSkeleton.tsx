"use client";

export default function ProjectStatusSkeleton() {
  return (
    <>
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className={`flex h-[52px] items-center gap-3 animate-pulse px-5 ${
            i % 2 === 0 ? "bg-white" : "bg-[#EDF2FF]"
          }`}
        >
          <div className="h-4 w-4 rounded bg-gray-200" />
          <div className="h-3 w-3 rounded-full bg-gray-200" />
          <div className="space-y-1.5">
            <div className="h-3 w-28 rounded bg-gray-200" />
            <div className="h-2.5 w-48 rounded bg-gray-200" />
          </div>
          <div className="flex-1" />
          <div className="h-8 w-8 rounded-md bg-gray-200" />
        </div>
      ))}
    </>
  );
}
