import { WORKFLOW_STEPS, type GuidePage } from "./guide-content";

/**
 * Builds the Flowtrium guide as a PDF in the browser and saves it as flowtrium-guide.pdf.
 * It covers the given pages (the ones this person can open) plus how a task moves from
 * creation to completion. jsPDF is loaded only when the button is pressed.
 */
export async function downloadGuidePdf(pages: GuidePage[], roleLabel: string | null): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 56;
  const width = pageWidth - margin * 2;
  const bottom = pageHeight - margin;
  let y = margin;

  const ink = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    doc.setTextColor((n >> 16) & 255, (n >> 8) & 255, n & 255);
  };
  const ensure = (needed: number) => {
    if (y + needed > bottom) {
      doc.addPage();
      y = margin;
    }
  };
  const write = (text: string, size: number, style: "normal" | "bold", color: string, gapAfter: number) => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    ink(color);
    const lines = doc.splitTextToSize(text, width) as string[];
    const lineHeight = size * 1.35;
    for (const line of lines) {
      ensure(lineHeight);
      doc.text(line, margin, y + size);
      y += lineHeight;
    }
    y += gapAfter;
  };
  const part = (name: string, text: string) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    const label = `${name}: `;
    const labelWidth = doc.getTextWidth(label);
    doc.setFont("helvetica", "normal");
    const lines = doc.splitTextToSize(text, width - 14) as string[];
    const lineHeight = 10.5 * 1.4;
    ensure(lineHeight * Math.min(2, lines.length + 1));
    // The name in bold, the explanation after it; long text wraps under the name.
    doc.setFont("helvetica", "bold");
    ink("#080D69");
    doc.text("-", margin, y + 10.5);
    doc.text(label, margin + 14, y + 10.5);
    doc.setFont("helvetica", "normal");
    ink("#374151");
    const first = doc.splitTextToSize(text, width - 14 - labelWidth) as string[];
    doc.text(first[0] ?? "", margin + 14 + labelWidth, y + 10.5);
    y += lineHeight;
    const rest = doc.splitTextToSize(first.slice(1).join(" "), width - 14) as string[];
    for (const line of rest.filter(Boolean)) {
      ensure(lineHeight);
      doc.text(line, margin + 14, y + 10.5);
      y += lineHeight;
    }
    y += 4;
  };

  // Cover
  write("Flowtrium", 28, "bold", "#5665F8", 4);
  write("Workspace guide", 18, "normal", "#080D69", 10);
  write(
    `What each part of Flowtrium does${roleLabel ? `, for the ${roleLabel} role` : ""}. ` +
      "You can also take the same tour inside the app: Settings > Guide > Start onboarding tour.",
    11,
    "normal",
    "#5F6799",
    6,
  );
  write(`Created ${new Date().toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}`, 9, "normal", "#9CA3AF", 18);

  // How work moves
  write("How a task moves", 15, "bold", "#080D69", 6);
  WORKFLOW_STEPS.forEach((step, i) => part(`${i + 1}. ${step.name}`, step.text));
  y += 12;

  // Pages
  write("The pages", 15, "bold", "#080D69", 8);
  for (const page of pages) {
    ensure(70);
    doc.setDrawColor(217, 219, 234);
    doc.line(margin, y, pageWidth - margin, y);
    y += 10;
    write(page.title, 13, "bold", "#5665F8", 2);
    write(page.intro, 10.5, "normal", "#5F6799", 6);
    for (const p of page.parts) part(p.name, p.text);
    y += 8;
  }

  // Page numbers
  const count = doc.getNumberOfPages();
  for (let i = 1; i <= count; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    ink("#9CA3AF");
    doc.text(`Flowtrium guide  |  Page ${i} of ${count}`, margin, pageHeight - 28);
  }

  doc.save("flowtrium-guide.pdf");
}
