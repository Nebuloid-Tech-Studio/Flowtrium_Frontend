import { CheckCircle2, Clock, Info, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";

/** Presentation only. Callers supply guidance from the same flags that enable their actions. */
export default function WorkflowContext({ title, children, tone = "neutral" }: {
  title: string;
  children: ReactNode;
  tone?: "neutral" | "waiting" | "revision" | "complete";
}) {
  const Icon = { neutral: Info, waiting: Clock, revision: RotateCcw, complete: CheckCircle2 }[tone];
  return (
    <div className="flex items-start gap-2.5 rounded-lg bg-[#F6F7FB] px-3 py-2.5 text-xs text-[#5F6799]">
      <Icon aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <div className="min-w-0">
        <p className="font-medium text-[#030526]">{title}</p>
        <div className="mt-0.5 leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
