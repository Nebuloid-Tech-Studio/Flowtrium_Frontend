"use client";

import { Bell, Moon, Plus } from "lucide-react";
import Button from "@/components/ui/Button";

export default function DashboardHeader({
  onNewProject,
}: {
  onNewProject: () => void;
}) {
  return (
    <header className="flex h-[60px] items-center justify-end gap-3">
      <button
        type="button"
        className="flex h-9 w-9 items-center justify-center rounded-lg text-[#030526] hover:bg-gray-100 transition-colors"
      >
        <Bell className="h-[18px] w-[18px]" />
      </button>
      <button
        type="button"
        className="flex h-9 w-9 items-center justify-center rounded-lg text-[#030526] hover:bg-gray-100 transition-colors"
      >
        <Moon className="h-[18px] w-[18px]" />
      </button>
      <Button className="gap-2" onClick={onNewProject}>
        <Plus className="h-4 w-4" />
        New Project
      </Button>
    </header>
  );
}
