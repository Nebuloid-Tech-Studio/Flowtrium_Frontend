"use client";

import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { useHeaderActionsSlot } from "@/components/layout/HeaderActionsSlot";
import { cn } from "@/lib/utils";
import BackLink from "./BackLink";
import Breadcrumbs, { type BreadcrumbItem } from "./Breadcrumbs";

export default function PageHeader({
  breadcrumbs,
  back,
  title,
  subtitle,
  actions,
  actionsInline = false,
}: {
  breadcrumbs?: BreadcrumbItem[];
  back?: { href: string; label?: string };
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  actionsInline?: boolean;
}) {
  const { slot, titleSlot } = useHeaderActionsSlot();

  const titleBlock = (
    <div className="min-w-0">
      {back && (
        <div className="mb-1.5">
          <BackLink href={back.href} label={back.label} />
        </div>
      )}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <div className="mb-1.5">
          <Breadcrumbs items={breadcrumbs} />
        </div>
      )}
      <h1 className="truncate text-2xl font-semibold text-[#111827]">
        {title}
      </h1>
      {subtitle && <p className="mt-1 text-sm text-[#6B7280]">{subtitle}</p>}
    </div>
  );

  const actionsNode = actions ? (
    <div className="flex shrink-0 items-center gap-3">{actions}</div>
  ) : null;

  const actionsTarget = actionsNode && !actionsInline ? slot : null;

  return (
    <header
      className={cn(
        "flex flex-wrap items-start gap-4",
        !titleSlot && "justify-between",
        titleSlot && actionsNode && !actionsTarget && "justify-end",
      )}
    >
      {titleSlot ? createPortal(titleBlock, titleSlot) : titleBlock}
      {actionsNode && actionsTarget
        ? createPortal(actionsNode, actionsTarget)
        : actionsNode}
    </header>
  );
}
