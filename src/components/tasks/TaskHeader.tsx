"use client";

import { Plus } from "lucide-react";
import PageHeader from "@/components/navigation/PageHeader";

interface TaskHeaderProps {
  canCreate: boolean;
  onAddTask: () => void;
}

export default function TaskHeader({ canCreate, onAddTask }: TaskHeaderProps) {
  return (
    <PageHeader
      title="Task"
      subtitle="Plan, assign, track and manage all project tasks from one place"
      actions={
        canCreate ? (
          <button
            type="button"
            onClick={onAddTask}
            className="flex h-9 items-center gap-2 rounded-lg bg-[#030526] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0a0f3a]"
          >
            <Plus className="h-4 w-4" />
            Add New Task
          </button>
        ) : null
      }
    />
  );
}
