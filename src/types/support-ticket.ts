// UNTESTED. Step 9 types. They mirror the backend responses. Nothing is invented client-side.

export type SupportCategory = "TECHNICAL_ISSUE" | "ACCOUNT_ACCESS" | "WORKZEN" | "BILLING" | "OTHER";

export type SupportStatus = "OPEN" | "IN_PROGRESS" | "WAITING_FOR_CUSTOMER" | "RESOLVED" | "CLOSED";

export const CATEGORY_LABELS: Record<SupportCategory, string> = {
  TECHNICAL_ISSUE: "Technical issue",
  ACCOUNT_ACCESS: "Account access",
  WORKZEN: "WorkZen",
  BILLING: "Billing",
  OTHER: "Other",
};

export const STATUS_LABELS: Record<SupportStatus, string> = {
  OPEN: "Open",
  IN_PROGRESS: "In progress",
  WAITING_FOR_CUSTOMER: "Waiting for you",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

/**
 * Status changes a Super Admin may make. This mirrors ADMIN_STATUS_TRANSITIONS on the server, which is the
 * authority. The client uses it only to show the valid choices.
 */
export const ADMIN_NEXT_STATUSES: Record<SupportStatus, SupportStatus[]> = {
  OPEN: ["IN_PROGRESS"],
  IN_PROGRESS: ["WAITING_FOR_CUSTOMER", "RESOLVED"],
  WAITING_FOR_CUSTOMER: ["IN_PROGRESS"],
  RESOLVED: ["CLOSED", "IN_PROGRESS"],
  CLOSED: [],
};

export interface SupportMessage {
  id: string;
  senderName: string | null;
  /** True when the message came from Flowtrium support (computed on the server). */
  fromSupport: boolean;
  message: string;
  createdAt: string;
}

export interface SupportTicketSummary {
  id: string;
  subject: string;
  category: SupportCategory;
  status: SupportStatus;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  closedAt: string | null;
  createdByName: string | null;
}

export interface SupportTicketDetail {
  id: string;
  organizationName: string | null;
  category: SupportCategory;
  subject: string;
  status: SupportStatus;
  priority: string;
  createdByName: string | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  closedAt: string | null;
  canReply: boolean;
  isOwnTicket: boolean;
  messages: SupportMessage[];
}

export interface AdminTicketSummary {
  id: string;
  organizationId: string;
  organizationName: string | null;
  subject: string;
  category: SupportCategory;
  status: SupportStatus;
  createdBy: { id: number; name: string | null; email: string | null };
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  closedAt: string | null;
}

export interface AdminTicketDetail {
  id: string;
  organizationName: string | null;
  category: SupportCategory;
  subject: string;
  status: SupportStatus;
  priority: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  closedAt: string | null;
  createdBy: { id: number; name: string | null; email: string | null } | null;
  assignedTo: number | null;
  messages: SupportMessage[];
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}
