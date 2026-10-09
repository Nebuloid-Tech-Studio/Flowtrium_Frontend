import type { ReactNode } from "react";
import Card from "@/components/ui/Card";

export default function RailCard({
  title,
  isEmpty,
  emptyText,
  footer,
  children,
}: {
  title: string;
  isEmpty: boolean;
  emptyText: string;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card className="p-4">
      <h3 className="mb-3 text-[13px] font-semibold text-[#080D69]">{title}</h3>
      {isEmpty ? <p className="text-[11px] text-[#5F6799]">{emptyText}</p> : children}
      {footer}
    </Card>
  );
}
