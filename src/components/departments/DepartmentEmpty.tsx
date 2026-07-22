"use client";

import { Building2 } from "lucide-react";

export default function DepartmentEmpty() {
  return (
    <tr>
      <td colSpan={9} className="h-32 text-center text-sm text-[#6B7280]">
        <div className="flex flex-col items-center justify-center gap-2">
          <Building2 className="h-8 w-8 text-[#D9DBEA]" />
          <p className="text-sm font-medium text-[#6B7280]">
            No departments found.
          </p>
          <p className="text-xs text-[#9CA3AF]">
            Create your first department to get started.
          </p>
        </div>
      </td>
    </tr>
  );
}
