"use client";

import { AlertTriangle, CheckCircle2, Clock, FileCheck } from "lucide-react";
import type { ApprovalCard, ApprovalsSummary } from "@/types/deliverable";

interface ApprovalsSummaryCardsProps {
  /** Undefined until the first answer arrives. */
  summary: ApprovalsSummary | undefined;
  selected: ApprovalCard | null;
  onSelect: (card: ApprovalCard) => void;
}

const CARDS: Array<{
  id: ApprovalCard;
  key: keyof ApprovalsSummary;
  label: string;
  hint: string;
  color: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: "AWAITING_MY_REVIEW",
    key: "awaitingMyReview",
    label: "Awaiting my review",
    hint: "Designs you can decide now",
    color: "#D97706",
    icon: FileCheck,
  },
  {
    id: "DUE_TODAY",
    key: "dueToday",
    label: "Task due today",
    hint: "Awaiting your review",
    color: "#7C3AED",
    icon: Clock,
  },
  {
    id: "OVERDUE",
    key: "overdue",
    label: "Task overdue",
    hint: "Awaiting your review",
    color: "#DC2626",
    icon: AlertTriangle,
  },
  {
    id: "RECENTLY_APPROVED",
    key: "recentlyApproved",
    label: "Recently approved",
    hint: "In the last 7 days",
    color: "#15803D",
    icon: CheckCircle2,
  },
];

export default function ApprovalsSummaryCards({ summary, selected, onSelect }: ApprovalsSummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {CARDS.map((card) => {
        const Icon = card.icon;
        const pressed = selected === card.id;
        return (
          <button
            key={card.id}
            type="button"
            aria-pressed={pressed}
            onClick={() => onSelect(card.id)}
            className={`flex min-h-[88px] items-center gap-3 rounded-xl border bg-white p-4 text-left shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition-colors hover:bg-[#F6F7FB] focus-visible:outline-2 focus-visible:outline-[#5665F8] ${
              pressed ? "border-[#5665F8] ring-1 ring-[#5665F8]" : "border-[#E5E7EB]"
            }`}
          >
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
              style={{ backgroundColor: `${card.color}1A`, color: card.color }}
            >
              <Icon className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-lg font-bold text-[#080D69]">{summary?.[card.key] ?? "—"}</span>
              <span className="block text-xs font-medium text-[#374151]">{card.label}</span>
              <span className="block text-[10px] text-[#6B7280]">{card.hint}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
