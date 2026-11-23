// UNTESTED. Step 7 types. Mirror the backend responses; nothing here is invented client-side.

/** Tenant view. NONE means the organization has never asked. Otherwise the most recent request's status. */
export type WorkzenRequestStatus = "NONE" | "PENDING" | "APPROVED" | "REJECTED";

export interface WorkzenRequestView {
  feature: "WORKZEN";
  requestStatus: WorkzenRequestStatus;
  requestedAt: string | null;
  reviewedAt: string | null;
  /** The Super Admin's note. Present only for a REJECTED request. */
  reviewNote: string | null;
  /** Read from the entitlement, never from the request. */
  enabled: boolean;
}

export type AdminUpgradeStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface PersonRef {
  id: number;
  name: string | null;
  email: string | null;
}

/** One row in the Super Admin WorkZen Requests list. */
export interface AdminUpgradeRequestRow {
  id: string;
  organizationId: string;
  organizationName: string | null;
  feature: string;
  status: AdminUpgradeStatus;
  requestedBy: PersonRef;
  createdAt: string;
  reviewedAt: string | null;
}

export interface AdminUpgradeRequestDetail extends AdminUpgradeRequestRow {
  requestMessage: string | null;
  reviewNote: string | null;
  reviewedBy: PersonRef | null;
}
