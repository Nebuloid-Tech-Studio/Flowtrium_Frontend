"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Compass, FileDown } from "lucide-react";
import PageHeader from "@/components/navigation/PageHeader";
import Button from "@/components/ui/Button";
import { pagesForCurrentUser, type GuidePage } from "@/lib/onboarding/guide-content";
import { downloadGuidePdf } from "@/lib/onboarding/guide-pdf";
import { writeTour } from "@/lib/onboarding/tour-state";
import { decodeAccessToken } from "@/lib/utils";

const ROLE_LABEL: Record<string, string> = {
  OWNER: "Owner",
  ADMIN: "Admin",
  MANAGER: "Manager",
  EMPLOYEE: "Employee",
};

export default function GuideSettingsPage() {
  const router = useRouter();
  // Worked out after mounting: it reads the menu this person sees.
  const [pages, setPages] = useState<GuidePage[]>([]);
  const [role, setRole] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPages(pagesForCurrentUser());
    setRole(ROLE_LABEL[decodeAccessToken()?.role ?? ""] ?? null);
  }, []);

  function startTour() {
    const steps = pagesForCurrentUser();
    if (steps.length === 0) return;
    writeTour({ paths: steps.map((p) => p.path), index: 0 });
    router.push(steps[0].path);
  }

  async function downloadPdf() {
    setError(null);
    setDownloading(true);
    try {
      await downloadGuidePdf(pagesForCurrentUser(), role);
    } catch {
      setError("The PDF could not be created. Please try again.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[{ label: "Settings", href: "/settings" }, { label: "Guide" }]}
        title="Guide"
        subtitle="Learn what each part of Flowtrium does: take the tour, or keep a PDF copy."
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col rounded-xl border border-[#E5E7EB] bg-white p-6">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF2FF]">
            <Compass className="h-5 w-5 text-[#4F46E5]" />
          </div>
          <h3 className="text-[15px] font-semibold text-[#111827]">Onboarding tour</h3>
          <p className="mt-1 flex-1 text-[13px] leading-relaxed text-[#6B7280]">
            A short card takes you from page to page and explains what each part does. Use Next
            and Back to move, and the cross to close it at any time.
          </p>
          <Button className="mt-4 w-fit" onClick={startTour} disabled={pages.length === 0}>
            <Compass className="mr-1.5 h-4 w-4" />
            Start onboarding tour
          </Button>
        </div>

        <div className="flex flex-col rounded-xl border border-[#E5E7EB] bg-white p-6">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[#ECFDF5]">
            <FileDown className="h-5 w-5 text-[#047857]" />
          </div>
          <h3 className="text-[15px] font-semibold text-[#111827]">PDF guide</h3>
          <p className="mt-1 flex-1 text-[13px] leading-relaxed text-[#6B7280]">
            The same explanations as a document you can save, print or share, with how a task
            moves from creation to completion.
          </p>
          <Button variant="outline" className="mt-4 w-fit" onClick={downloadPdf} disabled={downloading || pages.length === 0}>
            <FileDown className="mr-1.5 h-4 w-4" />
            {downloading ? "Preparing PDF..." : "Download PDF guide"}
          </Button>
          {error && <p className="mt-2 text-[12px] text-[#DC2626]">{error}</p>}
        </div>
      </div>

      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6">
        <h3 className="text-[14px] font-semibold text-[#111827]">
          What the guide covers{role ? ` for your role (${role})` : ""}
        </h3>
        <ul className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((p) => (
            <li key={p.path} className="text-[13px] text-[#374151]">
              <span className="font-medium text-[#111827]">{p.title}</span>
              <span className="text-[#6B7280]"> · {p.intro}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
