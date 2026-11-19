"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Building2 } from "lucide-react";
import ProfileImage from "@/components/ui/ProfileImage";
import { cn } from "@/lib/utils";

/** Two letters from the organization name, e.g. "Acme Corp" → "AC". Empty when there is no name. */
export function organizationInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  const letters = words.length > 1 ? `${words[0][0]}${words[1][0]}` : words[0].slice(0, 2);
  return letters.toUpperCase();
}

/**
 * The organization's logo, or initials / a building icon when it has none. ProfileImage also falls back when
 * the image fails to load, so no broken image icon is shown. object-contain keeps the logo's proportions.
 */
export function OrganizationLogoBox({
  logo,
  name,
  size,
}: {
  logo: string | null;
  name: string | null;
  size: "sm" | "lg";
}) {
  const box = size === "sm" ? "h-[34px] w-[34px]" : "h-16 w-16";
  const initials = name ? organizationInitials(name) : "";
  return (
    <ProfileImage
      src={logo}
      alt={name ?? "Organization logo"}
      className={cn(box, "shrink-0 rounded-xl bg-white object-contain p-2")}
      fallback={
        <div
          className={cn(
            box,
            "flex shrink-0 items-center justify-center rounded-xl bg-white/10 font-semibold text-white",
            size === "sm" ? "text-[12px]" : "text-[24px]",
          )}
          aria-label={name ?? "Organization"}
        >
          {initials || <Building2 className={size === "sm" ? "h-4 w-4" : "h-8 w-8"} />}
        </div>
      }
    />
  );
}

const NAME_LINE_PX = 15.6 * 1.375;

/**
 * Logo on the left, name beside it on the right. A one-line name is centred against the logo. A name that runs to
 * two or more lines (from Enter in the name field, or from wrapping) sits with its last line on the logo's bottom
 * edge. Long names wrap up to three lines, then end in an ellipsis; the full name is in the tooltip and in the DOM
 * for screen readers.
 */
export function OrganizationBrandingRow({ logo, name }: { logo: string | null; name: string | null }) {
  const nameRef = useRef<HTMLParagraphElement>(null);
  const [multiline, setMultiline] = useState(false);

  useLayoutEffect(() => {
    const element = nameRef.current;
    if (!element) {
      setMultiline(false);
      return;
    }
    const measure = () => setMultiline(element.offsetHeight > NAME_LINE_PX * 1.5);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [name]);

  return (
    <div className={cn("flex min-w-0 gap-3", multiline ? "items-end" : "items-center")}>
      <OrganizationLogoBox logo={logo} name={name} size="lg" />
      {name && (
        <p
          ref={nameRef}
          className="line-clamp-3 min-w-0 flex-1 whitespace-pre-line text-[15.6px] font-semibold leading-snug text-white [overflow-wrap:anywhere]"
          title={name}
        >
          {name}
        </p>
      )}
    </div>
  );
}
