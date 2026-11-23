import { authFetch } from "@/lib/utils";
import type {
  AdminTicketDetail,
  AdminTicketSummary,
  Paged,
  SupportCategory,
  SupportStatus,
  SupportTicketDetail,
  SupportTicketSummary,
} from "@/types/support-ticket";

// UNTESTED and INACTIVE (Step 9). These calls target routes that are not mounted yet. Nothing calls them
// until the support activation step.

async function request<T>(endpoint: string, init: RequestInit = {}): Promise<T> {
  const res = await authFetch(endpoint, init);
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(body?.message || "The request did not complete. Nothing was changed.");
  }
  return body?.data as T;
}

const json = (value: unknown): RequestInit => ({ method: "POST", body: JSON.stringify(value) });

// Tenant

export function listMyTickets(page: number, limit = 20) {
  return request<Paged<SupportTicketSummary>>(`/support/tickets?page=${page}&limit=${limit}`);
}

export function createTicket(input: { category: SupportCategory; subject: string; description: string }) {
  return request<SupportTicketDetail>("/support/tickets", json(input));
}

export function getMyTicket(id: string) {
  return request<SupportTicketDetail>(`/support/tickets/${id}`);
}

export function replyToMyTicket(id: string, message: string) {
  return request<SupportTicketDetail>(`/support/tickets/${id}/messages`, json({ message }));
}

// Super Admin

export function listAdminTickets(params: { organizationId?: string; category?: string; status?: string; q?: string; page: number; limit?: number }) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== "ALL") search.set(key, String(value));
  });
  return request<Paged<AdminTicketSummary>>(`/admin/support/tickets?${search.toString()}`);
}

export function getAdminTicket(id: string) {
  return request<AdminTicketDetail>(`/admin/support/tickets/${id}`);
}

export function replyAsSupport(id: string, message: string) {
  return request<AdminTicketDetail>(`/admin/support/tickets/${id}/messages`, json({ message }));
}

export function changeTicketStatus(id: string, status: SupportStatus) {
  return request<AdminTicketDetail>(`/admin/support/tickets/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}
