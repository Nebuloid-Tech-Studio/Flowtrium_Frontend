"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Compass, X } from "lucide-react";
import { GUIDE_PAGES, type GuidePage } from "@/lib/onboarding/guide-content";
import { onTourChange, readTour, writeTour, type TourState } from "@/lib/onboarding/tour-state";

/** The sidebar entry for a page: its link, or the fold-out group's button when the link is folded away. */
function menuElementFor(page: GuidePage): HTMLElement | null {
  const menu = document.querySelector("aside");
  if (!menu) return null;
  const link = menu.querySelector<HTMLElement>(`a[href="${page.menuHref}"]`);
  if (link && link.offsetHeight > 0) return link;
  if (page.menuHref.startsWith("/user-management")) {
    return (
      Array.from(menu.querySelectorAll<HTMLElement>("button")).find((b) =>
        /user management/i.test(`${b.textContent ?? ""} ${b.title ?? ""}`),
      ) ?? null
    );
  }
  return link;
}

/**
 * The onboarding tour card. It follows the person from page to page, says what each part of
 * the page does, and outlines that page in the menu. The cross closes it at any point.
 */
export default function OnboardingTour() {
  const pathname = usePathname();
  const router = useRouter();
  const [tour, setTour] = useState<TourState | null>(null);

  useEffect(() => {
    setTour(readTour());
    return onTourChange(() => setTour(readTour()));
  }, []);

  const page = tour ? GUIDE_PAGES.find((p) => p.path === tour.paths[tour.index]) ?? null : null;
  const onPage = !!page && pathname === page.path;

  // Outline the current page's menu entry while its step is showing.
  useEffect(() => {
    if (!page || !onPage) return;
    const el = menuElementFor(page);
    if (!el) return;
    const previous = { outline: el.style.outline, offset: el.style.outlineOffset };
    el.style.outline = "2px solid #8B95FF";
    el.style.outlineOffset = "2px";
    return () => {
      el.style.outline = previous.outline;
      el.style.outlineOffset = previous.offset;
    };
  }, [page, onPage]);

  if (!tour || !page) return null;

  const total = tour.paths.length;
  const last = tour.index === total - 1;
  const go = (index: number) => {
    writeTour({ ...tour, index });
    router.push(tour.paths[index]);
  };
  const close = () => writeTour(null);

  return (
    <div
      role="dialog"
      aria-label="Onboarding tour"
      className="fixed bottom-4 left-4 right-4 z-[60] max-h-[70vh] overflow-y-auto rounded-xl border border-[#D9DBEA] bg-white shadow-2xl sm:left-auto sm:right-6 sm:bottom-6 sm:w-[380px]"
    >
      <div className="flex items-center justify-between border-b border-[#EEF0F6] px-4 py-3">
        <p className="flex items-center gap-2 text-[12px] font-medium text-[#5665F8]">
          <Compass className="h-4 w-4" />
          Tour · Step {tour.index + 1} of {total}
        </p>
        <button
          type="button"
          onClick={close}
          aria-label="Close the tour"
          title="Close the tour"
          className="rounded-md p-1 text-[#9CA3AF] hover:bg-gray-100 hover:text-[#080D69]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="px-4 py-3">
        <h2 className="text-[15px] font-semibold text-[#080D69]">{page.title}</h2>
        <p className="mt-0.5 text-[12px] text-[#5F6799]">{page.intro}</p>

        {onPage ? (
          <ul className="mt-3 space-y-2.5">
            {page.parts.map((part) => (
              <li key={part.name} className="text-[12px] leading-relaxed text-[#374151]">
                <span className="font-semibold text-[#080D69]">{part.name}: </span>
                {part.text}
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-3 rounded-lg bg-[#F6F7FB] p-3 text-[12px] text-[#5F6799]">
            You left the tour&apos;s page.
            <button
              type="button"
              onClick={() => go(tour.index)}
              className="ml-1 font-medium text-[#5665F8] hover:underline"
            >
              Go back to {page.title}
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[#EEF0F6] px-4 py-3">
        <button
          type="button"
          onClick={() => go(tour.index - 1)}
          disabled={tour.index === 0}
          className="flex items-center gap-1 rounded-md px-2 py-1.5 text-[12px] font-medium text-[#5F6799] hover:bg-gray-100 disabled:opacity-40"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>
        <div className="flex gap-1" aria-hidden="true">
          {tour.paths.map((p, i) => (
            <span
              key={p}
              className={`h-1.5 w-1.5 rounded-full ${i === tour.index ? "bg-[#5665F8]" : "bg-[#D9DBEA]"}`}
            />
          ))}
        </div>
        {last ? (
          <button
            type="button"
            onClick={close}
            className="rounded-md bg-[#030526] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#1a1d30]"
          >
            Finish
          </button>
        ) : (
          <button
            type="button"
            onClick={() => go(tour.index + 1)}
            className="flex items-center gap-1 rounded-md bg-[#030526] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#1a1d30]"
          >
            Next
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
