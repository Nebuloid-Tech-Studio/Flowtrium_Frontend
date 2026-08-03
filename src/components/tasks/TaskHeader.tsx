"use client";

import { Plus } from "lucide-react";

interface TaskHeaderProps {
  canCreate: boolean;
  onAddTask: () => void;
}

export default function TaskHeader({ canCreate, onAddTask }: TaskHeaderProps) {
  return (
    <div className="flex items-start justify-between">
      <div>
        <h1 className="text-2xl font-bold text-[#111827]">Task</h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Plan, assign, track and manage all project tasks from one place
        </p>
      </div>
      {canCreate && (
        <button
          type="button"
          onClick={onAddTask}
          className="flex h-9 items-center gap-2 rounded-lg bg-[#030526] px-4 text-sm font-medium text-white hover:bg-[#0a0f3a] transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add New Task
        </button>
      )}
    </div>
  );
}
