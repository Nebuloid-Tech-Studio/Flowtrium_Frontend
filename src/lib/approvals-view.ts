/**
 * The Approvals page's filters and wording. The server decides what is listed, counted and decidable; this only keeps
 * the filters consistent and names what the server said. Pure, so the rules are testable.
 */
import type {
  ApprovalCard,
  ApprovalSort,
  ApprovalView,
  ApprovalsListResponse,
  DeliverableApprovalState,
} from "@/types/deliverable";
import type { ApprovalsQueryParams } from "@/services/approvals.service";

export interface ApprovalFilters {
  view: ApprovalView;
  status: "ALL" | DeliverableApprovalState;
  /** A summary card, which stands on its own: its list is exactly what its number counts. */
  card: ApprovalCard | null;
  projectId: string;
  search: string;
  submittedFrom: string;
  submittedTo: string;
  sort: ApprovalSort;
  page: number;
}

export const DEFAULT_FILTERS: ApprovalFilters = {
  view: "ALL",
  status: "ALL",
  card: null,
  projectId: "",
  search: "",
  submittedFrom: "",
  submittedTo: "",
  sort: "NEWEST",
  page: 1,
};

type FilterChange = Partial<Omit<ApprovalFilters, "card" | "page">>;

/**
 * Any change starts again at the first page. Filtering also leaves a selected card; sorting keeps it, because it lists
 * the same records.
 */
export function changeFilters(current: ApprovalFilters, change: FilterChange): ApprovalFilters {
  const onlySorts = Object.keys(change).every((key) => key === "sort");
  return { ...current, ...change, card: onlySorts ? current.card : null, page: 1 };
}

/** Selecting a card clears every other filter. Selecting it again returns to the whole list. */
export function selectCard(current: ApprovalFilters, card: ApprovalCard): ApprovalFilters {
  if (current.card === card) return DEFAULT_FILTERS;
  return { ...DEFAULT_FILTERS, card, sort: card === "RECENTLY_APPROVED" ? "NEWEST" : "URGENCY" };
}

export function isFiltered(filters: ApprovalFilters): boolean {
  return (
    !!filters.card ||
    filters.view !== "ALL" ||
    filters.status !== "ALL" ||
    !!filters.projectId ||
    !!filters.search ||
    !!filters.submittedFrom ||
    !!filters.submittedTo
  );
}

/** Dates are YYYY-MM-DD, which compare correctly as text. */
export function dateRangeProblem(filters: ApprovalFilters): string | null {
  const { submittedFrom, submittedTo } = filters;
  return submittedFrom && submittedTo && submittedFrom > submittedTo
    ? "The start date is after the end date."
    : null;
}

export function queryParams(filters: ApprovalFilters, limit: number): ApprovalsQueryParams {
  return {
    page: filters.page,
    limit,
    deliveryType: "DESIGN",
    view: filters.view,
    status: filters.status,
    card: filters.card ?? undefined,
    projectId: filters.projectId || undefined,
    search: filters.search || undefined,
    submittedFrom: filters.submittedFrom || undefined,
    submittedTo: filters.submittedTo || undefined,
    sort: filters.sort,
  };
}

/**
 * One cache entry for each set of filters. An answer is stored under the filters that asked for it, so a slow, older
 * request can never replace what the current filters show; its request is also cancelled.
 */
export function approvalsQueryOptions(
  filters: ApprovalFilters,
  limit: number,
  fetchList: (params: ApprovalsQueryParams, signal: AbortSignal) => Promise<ApprovalsListResponse>,
) {
  const params = queryParams(filters, limit);
  return {
    queryKey: ["approvals", params] as const,
    queryFn: ({ signal }: { signal: AbortSignal }) => fetchList(params, signal),
  };
}

/** The page to show when the list has shrunk under the one that was open. */
export function clampPage(page: number, totalPages: number): number {
  return Math.min(page, Math.max(1, totalPages));
}

export function showingRange(page: number, limit: number, total: number): string {
  if (total === 0) return "No approvals";
  const first = (page - 1) * limit + 1;
  const last = Math.min(total, page * limit);
  return `Showing ${first}–${last} of ${total} approval${total === 1 ? "" : "s"}`;
}

export interface StatusPresentation {
  label: string;
  color: string;
}

const STATUS: Record<DeliverableApprovalState, StatusPresentation> = {
  DRAFT: { label: "Draft", color: "#6B7280" },
  PENDING_APPROVAL: { label: "Pending", color: "#B45309" },
  CHANGES_REQUESTED: { label: "Changes requested", color: "#C2410C" },
  APPROVED: { label: "Approved", color: "#15803D" },
  REJECTED: { label: "Rejected", color: "#DC2626" },
};

/**
 * A stored "pending" design whose task is not in an active review can be decided by nobody, and says so. The stored
 * status is not changed. `effectiveApprovalStatus`, when given, is what the design presents now — an open revision
 * round or an undecided higher level overriding an approved record — and is preferred over the plain status.
 */
export function statusPresentation(item: {
  approvalStatus: DeliverableApprovalState | null;
  effectiveApprovalStatus?: DeliverableApprovalState | null;
  inActiveReview: boolean;
}): StatusPresentation {
  const status = item.effectiveApprovalStatus ?? item.approvalStatus;
  if (status === "PENDING_APPROVAL" && !item.inActiveReview) {
    return { label: "Not in active review", color: "#6B7280" };
  }
  return STATUS[status ?? "DRAFT"];
}

/** Names the decision that was made. Null while there is none. */
export function decisionWords(status: DeliverableApprovalState | null): { by: string; at: string } | null {
  if (status === "APPROVED") return { by: "Approved by", at: "Approved at" };
  if (status === "REJECTED") return { by: "Rejected by", at: "Rejected at" };
  if (status === "CHANGES_REQUESTED") return { by: "Changes requested by", at: "Changes requested at" };
  return null;
}

export function rowActionLabel(item: { canDecide: boolean }): string {
  return item.canDecide ? "Review" : "View details";
}

export type PreviewKind = "expired" | "image" | "pdf" | "file";

export function previewKind(
  version: { url: string | null; mimeType: string | null; fileExpiredAt?: string | null } | null,
): PreviewKind {
  if (version?.fileExpiredAt) return "expired";
  if (version?.mimeType === "application/pdf") return "pdf";
  if (version?.url && version.mimeType?.startsWith("image/")) return "image";
  return "file";
}

/** A date or timestamp as "30 Nov 2026". A plain date is that calendar day wherever it is read. */
export function formatDay(value: string | null | undefined): string {
  if (!value) return "—";
  const plain = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const date = plain ? new Date(Number(plain[1]), Number(plain[2]) - 1, Number(plain[3])) : new Date(value);
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
