"use client";

import { Bell, Moon, Plus } from "lucide-react";
import { useState } from "react";
import CreateProjectModal from "./create/CreateProjectModal";

export default function ProjectsHeader() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <>
      <header className="flex h-[72px] items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#111827]">
            Projects / All Projects
          </h1>
          <p className="mt-[4px] text-[13px] text-[#6B7280]">
            Plan, track and deliver all your projects in one place.
          </p>
        </div>
        <div className="flex items-center gap-5">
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
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="ml-6 inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#030526] px-[18px] text-sm font-medium text-white hover:bg-[#1a1d30] transition-colors"
          >
            <Plus className="h-4 w-4" />
            New Project
          </button>
        </div>
      </header>

      <CreateProjectModal
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      />
    </>
  );
}
