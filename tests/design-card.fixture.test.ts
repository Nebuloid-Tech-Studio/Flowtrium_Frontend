// Browser-only fixture bundled in CI. Render the real component; replace only routing and network data.
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import DesignPreviewCard from "../src/components/tasks/review/DesignPreviewCard";

window.fetch = async () => new Response(JSON.stringify({ success: true, data: [] }), { headers: { "Content-Type": "application/json" } });
const root = createRoot(document.getElementById("fixture")!);
let generation = 0;
window.renderScenario = ({ count, status, permission, longName, historical = false, withdrawn = false }) => {
  const actor = permission === "reviewer" ? 1 : 7;
  localStorage.setItem("accessToken", `fixture.${btoa(JSON.stringify({ userId: actor, role: "EMPLOYEE" }))}.fixture`);
  const shapes = [[1600, 300], [300, 1600], [800, 800]];
  const items = shapes.slice(0, count).map(([width, height], index) => {
    const name = longName ? `Design_${"very_long_filename_".repeat(25)}_${index}.png` : `Design ${index + 1}`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="#5665f8"/><rect x="5" y="5" width="${width - 10}" height="${height - 10}" fill="none" stroke="#fff" stroke-width="10"/></svg>`;
    return {
      id: `design-${index}`, taskId: "fixture-task", name, deliveryType: "DESIGN", requiresApproval: true,
      approvalStatus: status, effectiveApprovalStatus: status, latestVersionNumber: 1,
      historicalApproval: historical, withdrawn, fromSubtask: permission === "assignee",
      canRequestRevision: permission === "assignee" && status === "CHANGES_REQUESTED",
      originSubtaskId: "fixture-subtask",
      attribution: { originalContributor: "Original contributor", latestSubmittedBy: "Original contributor" },
      latestVersion: {
        id: `version-${index}`, versionNumber: 1, originalName: name, mimeType: "image/png",
        url: `data:image/svg+xml;base64,${btoa(svg)}`, createdAt: "2026-12-04T09:00:00Z",
        approvalStatus: status, canRemove: permission === "assignee" && status !== "DRAFT" && !withdrawn, canWithdraw: false,
        canReturn: permission === "assignee" && status === "CHANGES_REQUESTED",
        canRevise: permission === "assignee" && status === "CHANGES_REQUESTED",
        canChangeDecision: permission === "reviewer" && status === "APPROVED",
        canDecide: permission === "reviewer" && status === "PENDING_APPROVAL",
      },
    };
  });
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false, refetchOnWindowFocus: false } } });
  client.setQueryData(["design-deliverables", "fixture-task"], items);
  root.render(h(QueryClientProvider, { client }, h("div", { key: ++generation, "data-generation": generation }, h(DesignPreviewCard, {
    taskId: "fixture-task", assigneeId: 7,
    permissions: { canUpload: permission === "assignee", canSubmitReview: permission === "assignee" },
    underReview: permission === "reviewer", parentTaskId: permission === "integrator" ? "parent" : null,
    canIntegrate: permission === "integrator", decisionContext: { taskCompleted: false },
  }))));
  return generation;
};
