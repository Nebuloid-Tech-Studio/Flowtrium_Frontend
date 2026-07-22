"use client";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { restrictToVerticalAxis, restrictToParentElement } from "@dnd-kit/modifiers";
import { AlertCircle, RefreshCw } from "lucide-react";
import type { ProjectStatus } from "@/types/project-status";
import ProjectStatusRow from "./ProjectStatusRow";
import ProjectStatusSkeleton from "./ProjectStatusSkeleton";
import ProjectStatusEmpty from "./ProjectStatusEmpty";

interface ProjectStatusListProps {
  statuses: ProjectStatus[];
  loading: boolean;
  error: string | null;
  onDragEnd: (event: DragEndEvent) => void;
  onEdit?: (status: ProjectStatus) => void;
  onRetry: () => void;
  canEdit?: boolean;
}

export default function ProjectStatusList({
  statuses,
  loading,
  error,
  onDragEnd,
  onEdit,
  onRetry,
  canEdit = true,
}: ProjectStatusListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function renderContent() {
    if (loading) {
      return <ProjectStatusSkeleton />;
    }

    if (error && error !== "ACCESS_DENIED") {
      return (
        <div className="flex flex-col items-center justify-center py-16">
          <AlertCircle className="h-8 w-8 text-[#EF4444]" />
          <p className="mt-2 text-sm font-medium text-[#EF4444]">{error}</p>
          <p className="mt-1 text-xs text-[#9CA3AF]">Please try again.</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#374151] hover:bg-gray-50 transition-colors"
          >
            <RefreshCw className="h-3 w-3" />
            Retry
          </button>
        </div>
      );
    }

    if (statuses.length === 0) {
      return <ProjectStatusEmpty />;
    }

    return (
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
        modifiers={[restrictToVerticalAxis, restrictToParentElement]}
      >
        <SortableContext
          items={statuses.map((s) => s.id)}
          strategy={verticalListSortingStrategy}
        >
          {statuses.map((status, index) => (
            <ProjectStatusRow
              key={status.id}
              status={status}
              index={index}
              onEdit={onEdit}
              canEdit={canEdit}
            />
          ))}
        </SortableContext>
      </DndContext>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
      <div className="px-5 py-4">
        <h3 className="text-[16px] font-semibold text-[#111827]">
          Project Statuses
        </h3>
        <p className="mt-1 text-[13px] text-[#6B7280]">
          Manage workflow stages and their order.
        </p>
      </div>
      <div className="border-t border-[#E5E7EB]">
        {renderContent()}
      </div>
    </div>
  );
}
