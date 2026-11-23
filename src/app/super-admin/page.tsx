"use client";

import {
  Activity,
  Building2,
  ClipboardList,
  Clock,
  Inbox,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  RefreshCw,
  Settings,
  Users,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import DashboardProviders from "@/app/dashboard/DashboardProviders";
import RailCard from "@/components/dashboard/RailCard";
import OrganizationDetailModal from "@/components/super-admin/OrganizationDetailModal";
import OrganizationFilterSelect, { ALL_ORGANIZATIONS } from "@/components/super-admin/OrganizationFilterSelect";
import AccessRequestDetailModal from "@/components/super-admin/AccessRequestDetailModal";
import SupportInboxPanel from "@/components/super-admin/SupportInboxPanel";
import WorkzenRequestsPanel from "@/components/super-admin/WorkzenRequestsPanel";
import { SUPPORT_TICKETS_ENABLED } from "@/lib/support-activation";
import type { NavSection } from "@/components/dashboard/Sidebar";
import { StatCardGrid } from "@/components/dashboard/StatsCards";
import TableCard, { paginate } from "@/components/dashboard/TableCard";
import AppShell from "@/components/layout/AppShell";
import PageHeader from "@/components/navigation/PageHeader";
import SuperAdminLogin from "@/components/SuperAdminLogin";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { signout } from "@/lib/api";
import { formatDistanceToNow } from "@/lib/date-format";
import { authFetch, isAccessTokenValid, isSuperAdmin } from "@/lib/utils";

interface AccessRequest {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  requestedRole: string;
  companyName?: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  approvedAt?: string | null;
  organizationId?: string | null;
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface Organization {
  id: string;
  companyName: string;
  businessAddress?: string;
  createdAt: string;
  userCount: number;
  status: "ACTIVE" | "INACTIVE";
  deletionScheduledFor?: string | null;
}

interface User {
  id: number;
  /** The user's organization, for the Users tab filter. Always present in the users API response. */
  organizationId?: string | null;
  firstName: string;
  lastName: string;
  email: string;
  status: string;
  deletionScheduledFor?: string | null;
  createdAt: string;
  role?: { name: string };
  organization?: { companyName: string; status: "ACTIVE" | "INACTIVE" };
}

interface AuditLog {
  id: number;
  actorEmail: string;
  action: string;
  targetType: string;
  targetName: string;
  createdAt: string;
}

type RowActions<T> = {
  setStatus: (row: T, status: "ACTIVE" | "INACTIVE") => void;
  scheduleDeletion: (row: T) => void;
  cancelDeletion: (row: T) => void;
  deleteNow: (row: T) => void;
  download: (row: T) => void;
};

type View = "dashboard" | "requests" | "organizations" | "users" | "activity" | "support" | "workzen-requests";

const PER_PAGE = 8;

const requestFilters = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
] as const;

const userFilters = [
  { label: "All", value: "ALL" },
  { label: "Active", value: "ACTIVE" },
  { label: "Inactive", value: "INACTIVE" },
] as const;

const statusBadge = {
  PENDING: { variant: "warning", label: "Pending" },
  APPROVED: { variant: "success", label: "Approved" },
  REJECTED: { variant: "danger", label: "Rejected" },
} as const;

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function initialsOf(first: string, last: string): string {
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase() || "NA";
}

export default function SuperAdminPage() {
  const [access, setAccess] = useState<"checking" | "login" | "granted">("checking");

  useEffect(() => {
    setAccess(isAccessTokenValid() && isSuperAdmin() ? "granted" : "login");
  }, []);

  if (access === "checking") return <div className="min-h-screen bg-[#F6F7FB]" />;
  if (access === "login") return <SuperAdminLogin onSuccess={() => setAccess("granted")} />;

  return (
    <DashboardProviders>
      <Suspense fallback={<div className="min-h-screen bg-[#F6F7FB]" />}>
        <SuperAdminDashboard />
      </Suspense>
    </DashboardProviders>
  );
}

async function readError(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    return body.message || fallback;
  } catch {
    return fallback;
  }
}

async function fetchList<T>(endpoint: string, label: string): Promise<T[]> {
  const res = await authFetch(endpoint);
  if (!res.ok) throw new Error(await readError(res, `Failed to load ${label} (${res.status})`));
  const body = await res.json();
  return body.data || [];
}

function SuperAdminDashboard() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab");
  const view: View =
    tab === "requests" || tab === "organizations" || tab === "users" || tab === "activity" || tab === "workzen-requests" ||
    (tab === "support" && SUPPORT_TICKETS_ENABLED)
      ? tab
      : "dashboard";

  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrganizationId, setSelectedOrganizationId] = useState<string | null>(null);
  const [selectedRequestId, setSelectedRequestId] = useState<number | null>(null);

  const loadAll = useCallback(async () => {
    try {
      const [reqs, orgs, usrs, logs] = await Promise.all([
        fetchList<AccessRequest>("/access/access-requests", "access requests"),
        fetchList<Organization>("/admin/organizations", "organizations"),
        fetchList<User>("/admin/users", "users"),
        fetchList<AuditLog>("/admin/audit-logs", "activity logs"),
      ]);
      setRequests(reqs);
      setOrganizations(orgs);
      setUsers(usrs);
      setAuditLogs(logs);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const pendingRequests = useMemo(() => requests.filter((r) => r.status === "PENDING"), [requests]);

  async function signOut() {
    try {
      await signout();
    } catch {
      // Local sign-out still proceeds if the server call fails.
    }
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    window.location.href = "/super-admin";
  }

  async function approveRequest(requestId: number) {
    try {
      const res = await authFetch(`/access/approve-access/${requestId}`, { method: "POST" });
      if (!res.ok) throw new Error(await readError(res, "Failed to approve"));
      const body = await res.json();
      alert(body.message || "Access approved.");
      loadAll();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error approving request");
    }
  }

  async function rejectRequest(requestId: number) {
    const reason = prompt("Enter rejection reason:");
    if (!reason) return;

    try {
      const res = await authFetch(`/access/reject-access/${requestId}`, {
        method: "POST",
        body: JSON.stringify({ rejectionReason: reason }),
      });
      if (!res.ok) throw new Error(await readError(res, "Failed to reject"));
      alert("Request rejected.");
      loadAll();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error rejecting request");
    }
  }

  async function adminAction(endpoint: string, init: RequestInit, confirmMessage: string, fallbackError: string) {
    if (!confirm(confirmMessage)) return;
    try {
      const res = await authFetch(endpoint, init);
      if (!res.ok) throw new Error(await readError(res, fallbackError));
      const body = await res.json();
      alert(body.message || "Done.");
      loadAll();
    } catch (err) {
      alert(err instanceof Error ? err.message : fallbackError);
    }
  }

  function setUserStatus(user: User, status: "ACTIVE" | "INACTIVE") {
    const name = `${user.firstName} ${user.lastName}`;
    adminAction(
      `/admin/users/${user.id}/status`,
      { method: "PATCH", body: JSON.stringify({ status }) },
      status === "INACTIVE"
        ? `Deactivate ${name}? They will be signed out and unable to log in.`
        : `Activate ${name}? They will be able to log in again.`,
      "Failed to update user",
    );
  }

  function setOrganizationStatus(org: Organization, status: "ACTIVE" | "INACTIVE") {
    adminAction(
      `/admin/organizations/${org.id}/status`,
      { method: "PATCH", body: JSON.stringify({ status }) },
      status === "INACTIVE"
        ? `Deactivate ${org.companyName}? Everyone in it will be signed out and unable to log in.`
        : `Activate ${org.companyName}? Its users will be able to log in again.`,
      "Failed to update organization",
    );
  }

  function sendPasswordReset(user: User) {
    adminAction(
      `/admin/users/${user.id}/password-reset`,
      { method: "POST" },
      `Send a password reset link to ${user.email}?`,
      "Failed to send reset link",
    );
  }

  const SCHEDULE_NOTE =
    "Access is blocked immediately and everything is permanently deleted in 30 days unless you cancel.";

  function purgeNow(endpoint: string, name: string, label: string) {
    const typed = prompt(`This permanently deletes ${name} and cannot be undone.\n\nType ${label} to confirm:`);
    if (typed === null) return;
    adminAction(
      endpoint,
      { method: "POST", body: JSON.stringify({ confirm: typed }) },
      `Permanently delete ${name} now?`,
      "Failed to delete",
    );
  }

  async function downloadExport(endpoint: string, fileName: string) {
    try {
      const res = await authFetch(endpoint);
      if (!res.ok) throw new Error(await readError(res, "The download failed"));
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(url);
      loadAll();
    } catch (err) {
      alert(err instanceof Error ? err.message : "The download failed");
    }
  }

  const organizationActions: RowActions<Organization> = {
    setStatus: setOrganizationStatus,
    scheduleDeletion: (o) =>
      adminAction(
        `/admin/organizations/${o.id}/deletion`,
        { method: "POST" },
        `Delete ${o.companyName}? ${SCHEDULE_NOTE}`,
        "Failed to schedule deletion",
      ),
    cancelDeletion: (o) =>
      adminAction(
        `/admin/organizations/${o.id}/deletion`,
        { method: "DELETE" },
        `Cancel the deletion of ${o.companyName}?`,
        "Failed to cancel deletion",
      ),
    deleteNow: (o) => purgeNow(`/admin/organizations/${o.id}/purge`, o.companyName, "the organization name"),
    download: (o) => downloadExport(`/admin/organizations/${o.id}/export`, `${o.companyName}-export.zip`),
  };

  const userActions: RowActions<User> = {
    setStatus: setUserStatus,
    scheduleDeletion: (u) =>
      adminAction(
        `/admin/users/${u.id}/deletion`,
        { method: "POST" },
        `Delete ${u.firstName} ${u.lastName}? ${SCHEDULE_NOTE} Their projects and tasks will go to the organization Owner.`,
        "Failed to schedule deletion",
      ),
    cancelDeletion: (u) =>
      adminAction(
        `/admin/users/${u.id}/deletion`,
        { method: "DELETE" },
        `Cancel the deletion of ${u.firstName} ${u.lastName}?`,
        "Failed to cancel deletion",
      ),
    deleteNow: (u) => purgeNow(`/admin/users/${u.id}/purge`, `${u.firstName} ${u.lastName}`, "their email address"),
    download: (u) => downloadExport(`/admin/users/${u.id}/export`, `${u.email}-export.zip`),
  };

  const sidebarSections: NavSection[] = [
    {
      label: "MAIN",
      items: [
        { label: "Dashboard", icon: LayoutDashboard, href: "/super-admin", active: view === "dashboard" },
        {
          label: "Access Requests",
          icon: Inbox,
          href: "/super-admin?tab=requests",
          active: view === "requests",
          badge: pendingRequests.length,
        },
        { label: "Organizations", icon: Building2, href: "/super-admin?tab=organizations", active: view === "organizations" },
        // Owners' requests to add WorkZen + Attendance. Approving one enables the WORKZEN entitlement.
        { label: "WorkZen Requests", icon: ClipboardList, href: "/super-admin?tab=workzen-requests", active: view === "workzen-requests" },
        { label: "Users", icon: Users, href: "/super-admin?tab=users", active: view === "users" },
      ],
    },
    {
      label: "MONITORING",
      items: [{ label: "Activity Logs", icon: Activity, href: "/super-admin?tab=activity", active: view === "activity" }],
    },
    // Absent until SUPPORT_TICKETS_ENABLED is switched on (after the support backend is activated).
    ...(SUPPORT_TICKETS_ENABLED
      ? [
          {
            label: "SUPPORT",
            items: [
              { label: "Help & Support", icon: LifeBuoy, href: "/super-admin?tab=support", active: view === "support" },
            ],
          },
        ]
      : []),
    { label: "SYSTEM", items: [{ label: "Settings", icon: Settings, href: "#" }] },
  ];

  return (
    <AppShell sidebarSections={sidebarSections} roleCaption="SUPER ADMIN">
      <PageHeader
        title="Super Admin Dashboard"
        subtitle="Manage organizations, users, and access requests."
        actions={
          <Button variant="outline" className="gap-2" onClick={signOut}>
            <LogOut className="h-4 w-4" />
            Sign out
          </Button>
        }
      />

      {loading ? (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {["requests", "pending", "organizations", "users"].map((key) => (
              <div key={key} className="h-[76px] animate-pulse rounded-xl bg-gray-100" />
            ))}
          </div>
          <div className="h-[520px] animate-pulse rounded-xl bg-gray-100" />
        </div>
      ) : error ? (
        <Card className="mt-4 flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
          <p className="text-[13px] font-medium text-[#080D69]">{error}</p>
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => {
              setLoading(true);
              loadAll();
            }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </Button>
        </Card>
      ) : (
        <div className="mt-4">
          <StatCardGrid
            stats={[
              { label: "Total Requests", value: requests.length, color: "#2563EB", icon: ClipboardList },
              { label: "Pending", value: pendingRequests.length, color: "#D97706", icon: Clock },
              { label: "Organizations", value: organizations.length, color: "#7C3AED", icon: Building2 },
              { label: "Total Users", value: users.length, color: "#16A34A", icon: Users },
            ]}
          />
          <div className="grid gap-4" style={{ gridTemplateColumns: "minmax(0,1fr) 300px", alignItems: "start" }}>
            <div className="min-w-0">
              {view === "organizations" ? (
                <OrganizationsTable
                  organizations={organizations}
                  actions={organizationActions}
                  onOpen={setSelectedOrganizationId}
                />
              ) : view === "users" ? (
                <UsersTable
                  users={users}
                  organizations={organizations}
                  actions={userActions}
                  onSendReset={sendPasswordReset}
                />
              ) : view === "activity" ? (
                <ActivityTable logs={auditLogs} />
              ) : view === "workzen-requests" ? (
                <WorkzenRequestsPanel organizations={organizations} />
              ) : view === "support" ? (
                <SupportInboxPanel organizations={organizations} />
              ) : (
                <RequestsTable
                  requests={requests}
                  onApprove={approveRequest}
                  onReject={rejectRequest}
                  onOpen={setSelectedRequestId}
                />
              )}
            </div>
            <div className="min-w-0">
              <SuperAdminRail organizations={organizations} pendingRequests={pendingRequests} requests={requests} />
            </div>
          </div>
        </div>
      )}
      {selectedRequestId !== null && (
        <AccessRequestDetailModal
          request={requests.find((r) => r.id === selectedRequestId) ?? null}
          onClose={() => setSelectedRequestId(null)}
          onChanged={loadAll}
        />
      )}
      {selectedOrganizationId && (
        <OrganizationDetailModal
          organizationId={selectedOrganizationId}
          onClose={() => setSelectedOrganizationId(null)}
          onChanged={loadAll}
        />
      )}
    </AppShell>
  );
}

function RequestsTable({
  requests,
  onApprove,
  onReject,
  onOpen,
}: {
  requests: AccessRequest[];
  onApprove: (id: number) => void;
  onReject: (id: number) => void;
  onOpen: (id: number) => void;
}) {
  const [filter, setFilter] = useState<string>("PENDING");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return requests.filter((r) => {
      const matchFilter = filter === "ALL" || r.status === filter;
      const matchSearch =
        `${r.firstName} ${r.lastName}`.toLowerCase().includes(term) ||
        r.email.toLowerCase().includes(term) ||
        (r.companyName || "").toLowerCase().includes(term);
      return matchFilter && matchSearch;
    });
  }, [requests, filter, search]);

  const { page: safePage, rows } = paginate(filtered, page, PER_PAGE);
  const filterLabel = requestFilters.find((f) => f.value === filter)?.label ?? "";

  return (
    <TableCard
      title="Access Requests"
      filters={requestFilters}
      activeFilter={filter}
      onFilterChange={(value) => {
        setFilter(value);
        setPage(1);
      }}
      search={search}
      onSearchChange={(value) => {
        setSearch(value);
        setPage(1);
      }}
      searchPlaceholder="Search by name, email, or company..."
      columns={["Name", "Email", "Company", "Requested", "Status", "Actions"]}
      emptyText={filter === "ALL" ? "No requests found." : `No ${filterLabel.toLowerCase()} requests found.`}
      total={filtered.length}
      page={safePage}
      perPage={PER_PAGE}
      onPageChange={setPage}
    >
      {rows.map((r) => (
        <tr key={r.id} className="h-[44px] border-b border-[#D9DBEA]/50 last:border-0">
          <td className="px-4 py-1.5">
            <p className="text-[11px] font-medium text-[#080D69]">
              {r.firstName} {r.lastName}
            </p>
            <p className="text-[10px] text-[#5F6799]">{r.requestedRole}</p>
          </td>
          <td className="px-3 py-0 text-[11px] text-[#5F6799]">{r.email}</td>
          <td className="px-3 py-0 text-[11px] text-[#5F6799]">{r.companyName || "—"}</td>
          <td className="px-3 py-0 text-[11px] text-[#5F6799]">{formatDate(r.createdAt)}</td>
          <td className="px-3 py-0">
            <Badge variant={statusBadge[r.status].variant}>{statusBadge[r.status].label}</Badge>
          </td>
          <td className="px-3 py-0">
            <div className="flex items-center gap-1.5">
              <Button size="sm" variant="ghost" onClick={() => onOpen(r.id)}>
                View details
              </Button>
              {r.status === "PENDING" && (
                <>
                  <Button size="sm" onClick={() => onApprove(r.id)}>
                    Approve
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => onReject(r.id)}>
                    Reject
                  </Button>
                </>
              )}
            </div>
          </td>
        </tr>
      ))}
    </TableCard>
  );
}

function LifecycleStatus({ status, deletionScheduledFor }: { status: string; deletionScheduledFor?: string | null }) {
  if (deletionScheduledFor) {
    return <Badge variant="danger">Deletes {formatDate(deletionScheduledFor)}</Badge>;
  }
  return (
    <Badge variant={status === "INACTIVE" ? "warning" : "success"}>
      {status === "INACTIVE" ? "Inactive" : "Active"}
    </Badge>
  );
}

const dangerButton = "text-[#EF4444] hover:bg-[#EF44441A]";

function LifecycleActions<T extends { status: string; deletionScheduledFor?: string | null }>({
  row,
  actions,
  children,
}: {
  row: T;
  actions: RowActions<T>;
  children?: ReactNode;
}) {
  if (row.deletionScheduledFor) {
    return (
      <div className="flex items-center gap-1.5">
        <Button size="sm" variant="ghost" onClick={() => actions.download(row)}>
          Download data
        </Button>
        <Button size="sm" variant="outline" onClick={() => actions.cancelDeletion(row)}>
          Cancel deletion
        </Button>
        <Button size="sm" variant="ghost" className={dangerButton} onClick={() => actions.deleteNow(row)}>
          Delete now
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      {row.status === "INACTIVE" ? (
        <Button size="sm" onClick={() => actions.setStatus(row, "ACTIVE")}>
          Activate
        </Button>
      ) : (
        <Button size="sm" variant="outline" onClick={() => actions.setStatus(row, "INACTIVE")}>
          Deactivate
        </Button>
      )}
      {children}
      <Button size="sm" variant="ghost" className={dangerButton} onClick={() => actions.scheduleDeletion(row)}>
        Delete
      </Button>
    </div>
  );
}

function OrganizationsTable({
  organizations,
  actions,
  onOpen,
}: {
  organizations: Organization[];
  actions: RowActions<Organization>;
  onOpen: (organizationId: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return organizations.filter(
      (o) =>
        o.companyName.toLowerCase().includes(term) || (o.businessAddress || "").toLowerCase().includes(term),
    );
  }, [organizations, search]);

  const { page: safePage, rows } = paginate(filtered, page, PER_PAGE);

  return (
    <TableCard
      title="Organizations"
      search={search}
      onSearchChange={(value) => {
        setSearch(value);
        setPage(1);
      }}
      searchPlaceholder="Search by company or address..."
      columns={["Organization", "Address", "Users", "Created", "Status", "Actions"]}
      emptyText="No organizations found."
      total={filtered.length}
      page={safePage}
      perPage={PER_PAGE}
      onPageChange={setPage}
    >
      {rows.map((o) => (
        <tr key={o.id} className="h-[44px] border-b border-[#D9DBEA]/50 last:border-0">
          <td className="px-4 py-0 text-[11px] font-medium text-[#080D69]">
            <button
              type="button"
              onClick={() => onOpen(o.id)}
              className="text-left hover:underline focus:outline-none focus-visible:underline"
            >
              {o.companyName}
            </button>
          </td>
          <td className="px-3 py-0 text-[11px] text-[#5F6799]">{o.businessAddress || "—"}</td>
          <td className="px-3 py-0 text-[11px] text-[#5F6799]">{o.userCount}</td>
          <td className="px-3 py-0 text-[11px] text-[#5F6799]">{formatDate(o.createdAt)}</td>
          <td className="px-3 py-0">
            <LifecycleStatus status={o.status} deletionScheduledFor={o.deletionScheduledFor} />
          </td>
          <td className="px-3 py-0">
            <LifecycleActions row={o} actions={actions} />
          </td>
        </tr>
      ))}
    </TableCard>
  );
}

function UsersTable({
  users,
  organizations,
  actions,
  onSendReset,
}: {
  users: User[];
  organizations: Organization[];
  actions: RowActions<User>;
  onSendReset: (user: User) => void;
}) {
  const [filter, setFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [organizationFilter, setOrganizationFilter] = useState<string>(ALL_ORGANIZATIONS);

  // Matched by stable id. A selection that is no longer in the latest organization list falls back to All.
  const activeOrganizationId = organizations.some((o) => o.id === organizationFilter)
    ? organizationFilter
    : ALL_ORGANIZATIONS;
  const selectedOrganizationName = organizations.find((o) => o.id === activeOrganizationId)?.companyName;

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return users.filter((u) => {
      const matchFilter = filter === "ALL" || u.status === filter;
      // Users with no organization id, or one not in the list, appear only under All Organizations.
      const matchOrganization =
        activeOrganizationId === ALL_ORGANIZATIONS || u.organizationId === activeOrganizationId;
      const matchSearch =
        `${u.firstName} ${u.lastName}`.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term) ||
        (u.organization?.companyName || "").toLowerCase().includes(term);
      return matchFilter && matchOrganization && matchSearch;
    });
  }, [users, filter, search, activeOrganizationId]);

  const { page: safePage, rows } = paginate(filtered, page, PER_PAGE);

  return (
    <TableCard
      title="Users"
      filters={userFilters}
      activeFilter={filter}
      onFilterChange={(value) => {
        setFilter(value);
        setPage(1);
      }}
      search={search}
      onSearchChange={(value) => {
        setSearch(value);
        setPage(1);
      }}
      searchPlaceholder="Search by name, email, or organization..."
      toolbar={
        <OrganizationFilterSelect
          organizations={organizations}
          value={activeOrganizationId}
          onChange={(value) => {
            setOrganizationFilter(value);
            setPage(1);
          }}
        />
      }
      columns={["Name", "Email", "Role", "Organization", "Status", "Joined", "Actions"]}
      emptyText={
        activeOrganizationId === ALL_ORGANIZATIONS
          ? "No users found."
          : `No users found in ${selectedOrganizationName ?? "this organization"}.`
      }
      total={filtered.length}
      page={safePage}
      perPage={PER_PAGE}
      onPageChange={setPage}
    >
      {rows.map((u) => (
        <tr key={u.id} className="h-[44px] border-b border-[#D9DBEA]/50 last:border-0">
          <td className="px-4 py-0 text-[11px] font-medium text-[#080D69]">
            {u.firstName} {u.lastName}
          </td>
          <td className="px-3 py-0 text-[11px] text-[#5F6799]">{u.email}</td>
          <td className="px-3 py-0 text-[11px] text-[#5F6799]">{u.role?.name || "—"}</td>
          <td className="px-3 py-0 text-[11px] text-[#5F6799]">{u.organization?.companyName || "—"}</td>
          <td className="px-3 py-0">
            <LifecycleStatus status={u.status} deletionScheduledFor={u.deletionScheduledFor} />
          </td>
          <td className="px-3 py-0 text-[11px] text-[#5F6799]">{formatDate(u.createdAt)}</td>
          <td className="px-3 py-0">
            <LifecycleActions row={u} actions={actions}>
              <Button size="sm" variant="ghost" onClick={() => onSendReset(u)}>
                Reset password
              </Button>
            </LifecycleActions>
          </td>
        </tr>
      ))}
    </TableCard>
  );
}

const actionLabels: Record<string, string> = {
  USER_ACTIVATED: "Activated user",
  USER_DEACTIVATED: "Deactivated user",
  PASSWORD_RESET_SENT: "Sent password reset",
  USER_DELETION_SCHEDULED: "Scheduled user deletion",
  USER_DELETION_CANCELLED: "Cancelled user deletion",
  USER_DELETED: "Permanently deleted user",
  ORGANIZATION_ACTIVATED: "Activated organization",
  ORGANIZATION_DEACTIVATED: "Deactivated organization",
  ORGANIZATION_DELETION_SCHEDULED: "Scheduled organization deletion",
  ORGANIZATION_DELETION_CANCELLED: "Cancelled organization deletion",
  ORGANIZATION_DELETED: "Permanently deleted organization",
  ORGANIZATION_EXPORTED: "Downloaded organization data",
  USER_EXPORTED: "Downloaded user data",
  WORKZEN_ACCESS_GRANTED: "Granted WorkZen access",
  WORKZEN_ACCESS_REVOKED: "Revoked WorkZen access",
};

function ActivityTable({ logs }: { logs: AuditLog[] }) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return logs.filter(
      (l) =>
        l.targetName.toLowerCase().includes(term) ||
        l.actorEmail.toLowerCase().includes(term) ||
        (actionLabels[l.action] || l.action).toLowerCase().includes(term),
    );
  }, [logs, search]);

  const { page: safePage, rows } = paginate(filtered, page, PER_PAGE);

  return (
    <TableCard
      title="Activity Logs"
      search={search}
      onSearchChange={(value) => {
        setSearch(value);
        setPage(1);
      }}
      searchPlaceholder="Search by action, name, or admin..."
      columns={["When", "Action", "Target", "By"]}
      emptyText="No activity yet."
      total={filtered.length}
      page={safePage}
      perPage={PER_PAGE}
      onPageChange={setPage}
    >
      {rows.map((l) => (
        <tr key={l.id} className="h-[44px] border-b border-[#D9DBEA]/50 last:border-0">
          <td className="px-4 py-0 text-[11px] text-[#5F6799]">{formatDistanceToNow(l.createdAt)}</td>
          <td className="px-3 py-0 text-[11px] font-medium text-[#080D69]">{actionLabels[l.action] || l.action}</td>
          <td className="px-3 py-0 text-[11px] text-[#5F6799]">{l.targetName}</td>
          <td className="px-3 py-0 text-[11px] text-[#5F6799]">{l.actorEmail}</td>
        </tr>
      ))}
    </TableCard>
  );
}

function SuperAdminRail({
  organizations,
  pendingRequests,
  requests,
}: {
  organizations: Organization[];
  pendingRequests: AccessRequest[];
  requests: AccessRequest[];
}) {
  const router = useRouter();

  const recentActivity = useMemo(
    () =>
      requests
        .map((r) => {
          if (r.status === "APPROVED") return { r, action: "was approved", at: r.approvedAt || r.updatedAt };
          if (r.status === "REJECTED") return { r, action: "was rejected", at: r.updatedAt };
          return { r, action: "requested access", at: r.createdAt };
        })
        .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
        .slice(0, 5),
    [requests],
  );

  return (
    <aside className="w-full space-y-4">
      <RailCard title="Newest Organizations" isEmpty={organizations.length === 0} emptyText="No organizations yet.">
        <div className="space-y-2">
          {organizations.slice(0, 5).map((o) => (
            <div key={o.id} className="flex items-start gap-2.5 rounded-lg border border-[#D9DBEA] p-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#ADB3DF]/20">
                <Building2 className="h-3.5 w-3.5 text-[#030526]" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-medium text-[#080D69]">{o.companyName}</p>
                <p className="text-[10px] text-[#5F6799]">
                  {o.userCount} {o.userCount === 1 ? "user" : "users"} · {formatDate(o.createdAt)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </RailCard>

      <RailCard title="Pending Approvals" isEmpty={pendingRequests.length === 0} emptyText="No pending approvals.">
        <div className="space-y-2">
          {pendingRequests.slice(0, 5).map((r) => (
            <div key={r.id} className="flex items-center gap-2.5 rounded-lg border border-[#D9DBEA] p-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-medium text-[#080D69]">
                  {r.firstName} {r.lastName}
                </p>
                <p className="truncate text-[10px] text-[#5F6799]">
                  {r.requestedRole}
                  {r.companyName ? ` · ${r.companyName}` : ""}
                </p>
                <p className="text-[10px] text-[#5F6799]">{formatDistanceToNow(r.createdAt)}</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="shrink-0"
                onClick={() => router.push("/super-admin?tab=requests")}
              >
                Review
              </Button>
            </div>
          ))}
        </div>
      </RailCard>

      <RailCard title="Recent Activity" isEmpty={recentActivity.length === 0} emptyText="No recent activity.">
        <div className="space-y-2.5">
          {recentActivity.map(({ r, action, at }) => (
            <div key={r.id} className="flex items-start gap-2.5">
              <Avatar initials={initialsOf(r.firstName, r.lastName)} size="sm" className="shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-[#5F6799]">
                  <span className="font-medium text-[#080D69]">
                    {r.firstName} {r.lastName}
                  </span>{" "}
                  {action}
                </p>
                <p className="mt-0.5 text-[10px] text-[#5F6799]/60">{formatDistanceToNow(at)}</p>
              </div>
            </div>
          ))}
        </div>
      </RailCard>
    </aside>
  );
}
