"use client";

export default function DepartmentSkeleton() {
  return (
    <tr>
      <td colSpan={9} className="px-3 py-8">
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton
              key={i}
              className="flex h-[70px] items-center gap-3 animate-pulse"
            >
              <div className="h-[14px] w-[14px] rounded bg-gray-200" />
              <div className="flex items-center gap-3 flex-1">
                <div className="h-10 w-10 rounded-lg bg-gray-200" />
                <div className="space-y-1.5">
                  <div className="h-3 w-28 rounded bg-gray-200" />
                  <div className="h-2.5 w-20 rounded bg-gray-200" />
                </div>
              </div>
              <div className="flex items-center gap-2 w-44">
                <div className="h-8 w-8 rounded-full bg-gray-200" />
                <div className="space-y-1">
                  <div className="h-2.5 w-20 rounded bg-gray-200" />
                  <div className="h-2 w-24 rounded bg-gray-200" />
                </div>
              </div>
              <div className="h-3 w-8 rounded bg-gray-200" />
              <div className="h-3 w-8 rounded bg-gray-200" />
              <div className="h-3 w-8 rounded bg-gray-200" />
              <div className="h-10 w-10 rounded-full bg-gray-200" />
              <div className="h-5 w-14 rounded bg-gray-200" />
              <div className="flex gap-1">
                <div className="h-8 w-8 rounded-md bg-gray-200" />
                <div className="h-8 w-8 rounded-md bg-gray-200" />
                <div className="h-8 w-8 rounded-md bg-gray-200" />
                <div className="h-8 w-8 rounded-md bg-gray-200" />
              </div>
            </div>
          ))}
        </div>
      </td>
    </tr>
  );
}
