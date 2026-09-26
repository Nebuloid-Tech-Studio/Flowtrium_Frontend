import { Fragment } from "react";
import Link from "next/link";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export default function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  if (items.length === 0) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1.5 text-[13px]"
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const key = `${item.label}-${index}`;

        return (
          <Fragment key={key}>
            {index > 0 && <span className="text-[#9CA3AF]">/</span>}
            {item.href ? (
              <Link
                href={item.href}
                className="max-w-[260px] truncate text-[#6B7280] transition-colors hover:text-[#111827]"
              >
                {item.label}
              </Link>
            ) : (
              <span
                className={`max-w-[260px] truncate ${isLast ? "font-medium text-[#111827]" : "text-[#6B7280]"}`}
                aria-current={isLast ? "page" : undefined}
              >
                {item.label}
              </span>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
