"use client";

import { FolderKanban } from "lucide-react";

export default function ProjectTemplateEmpty() {
  return (
    <tr>
      <td colSpan={6} className="h-40 text-center text-sm text-[#6B7280]">
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F3F4F6]">
            <FolderKanban className="h-7 w-7 text-[#9CA3AF]" />
          </div>
          <div>
            <p className="text-[15px] font-semibold text-[#111827]">
              No Project Templates Found
            </p>
            <p className="mt-1 text-[13px] text-[#6B7280]">
              Create your first project template to quickly start new projects.
            </p>
          </div>
        </div>
      </td>
    </tr>
  );
}
