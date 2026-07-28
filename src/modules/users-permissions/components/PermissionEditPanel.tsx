"use client";

import { useState } from "react";
import type {
  AccessLevel,
  Module,
  UpdatePermission,
} from "../types/permission";

const GRID_COLS = "grid grid-cols-[minmax(280px,1fr)_110px_110px_140px_110px]";

const LEVELS: { key: AccessLevel; label: string }[] = [
  { key: "FULL", label: "Full" },
  { key: "VIEW", label: "View" },
  { key: "CREATE_UPDATE", label: "Edit" },
  { key: "NONE", label: "None" },
];

export default function PermissionEditPanel({
  module,
  onSave,
  onCancel,
  isSaving,
}: {
  module: Module;
  onSave: (permissions: UpdatePermission[]) => void;
  onCancel: () => void;
  isSaving?: boolean;
}) {
  const [values, setValues] = useState<Record<string, AccessLevel>>(
    Object.fromEntries(
      module.permissions.map((p) => [p.permissionId, p.accessLevel]),
    ),
  );

  function handleChange(permissionId: string, accessLevel: AccessLevel) {
    setValues((prev) => ({ ...prev, [permissionId]: accessLevel }));
  }

  function handleSave() {
    const permissions = Object.entries(values).map(
      ([permissionId, accessLevel]) => ({
        permissionId,
        accessLevel,
      }),
    );
    onSave(permissions);
  }

  return (
    <div>
      <div className="divide-y divide-[#F1F3F7]">
        {module.permissions.map((permission) => (
          <div
            key={permission.permissionId}
            className={`${GRID_COLS} items-center h-[34px] hover:bg-[#F8FAFC] transition-all duration-150`}
          >
            <span className="text-[13px] font-medium text-[#374151] pl-4">
              {permission.displayName}
            </span>
            {LEVELS.map((level) => {
              const isSelected =
                values[permission.permissionId] === level.key;
              return (
                <div
                  key={level.key}
                  className="flex items-center justify-center"
                >
                  <button
                    type="button"
                    onClick={() =>
                      handleChange(permission.permissionId, level.key)
                    }
                    aria-label={`${permission.displayName}: ${level.label}`}
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:ring-offset-1 ${
                      isSelected
                        ? "border-[#4F46E5] bg-[#4F46E5]"
                        : "border-[#D1D5DB] bg-white hover:border-[#4F46E5]"
                    }`}
                  >
                    {isSelected && (
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-end gap-3 mt-4 pt-4 border-t border-[#E5E7EB]">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-8 items-center rounded-lg border border-[#D9DBEA] bg-white px-4 text-[12px] font-medium text-[#374151] transition-colors duration-150 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:ring-offset-1"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex h-8 items-center rounded-lg bg-[#030526] px-4 text-[12px] font-medium text-white transition-colors duration-150 hover:bg-[#1a1d30] focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
}
