import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function BackLink({
  href,
  label = "Back",
  variant = "default",
}: {
  href: string;
  label?: string;
  variant?: "default" | "solid";
}) {
  if (variant === "solid") {
    return (
      <Link
        href={href}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#030526] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1a1d30]"
      >
        <ArrowLeft className="h-4 w-4" />
        {label}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6B7280] transition-colors hover:text-[#111827]"
    >
      <ArrowLeft className="h-4 w-4" />
      {label}
    </Link>
  );
}
