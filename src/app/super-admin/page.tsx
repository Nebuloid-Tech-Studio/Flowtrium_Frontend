"use client";

import { useEffect, useState } from "react";
import { Search, Users, Building2, CheckCircle, Clock, XCircle, LogOut } from "lucide-react";
import SuperAdminLogin from "@/components/SuperAdminLogin";
import { signout } from "@/lib/api";
import { authFetch, isAccessTokenValid, isSuperAdmin } from "@/lib/utils";

interface AccessRequest {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  requestedRole: string;
  companyName?: string;
  status: string;
  createdAt: string;
}

interface Organization {
  id: string;
  companyName: string;
  businessAddress?: string;
  createdAt: string;
  userCount?: number;
}

interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  status: string;
  roleId: number;
  organizationId: string;
  role?: { name: string };
  organization?: { companyName: string };
}

type TabType = "requests" | "organizations" | "users";

export default function SuperAdminPage() {
  const [access, setAccess] = useState<"checking" | "login" | "granted">("checking");

  useEffect(() => {
    setAccess(isAccessTokenValid() && isSuperAdmin() ? "granted" : "login");
  }, []);

  if (access === "checking") return <div className="min-h-screen bg-zinc-950" />;
  if (access === "login") return <SuperAdminLogin onSuccess={() => setAccess("granted")} />;
  return <SuperAdminDashboard />;
}

function SuperAdminDashboard() {
  const [activeTab, setActiveTab] = useState<TabType>("requests");
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("PENDING");
  useEffect(() => {
    if (activeTab === "requests") {
      fetchRequests();
    } else if (activeTab === "organizations") {
      fetchOrganizations();
    } else if (activeTab === "users") {
      fetchUsers();
    }
  }, [activeTab, filterStatus]);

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

  async function readError(res: Response, fallback: string): Promise<string> {
    try {
      const body = await res.json();
      return body.message || fallback;
    } catch {
      return fallback;
    }
  }

  async function fetchRequests() {
    try {
      setLoading(true);
      const res = await authFetch(`/access/access-requests?status=${filterStatus}`);
      if (!res.ok) throw new Error(await readError(res, `Failed to fetch requests (${res.status})`));
      const data = await res.json();
      setRequests(data.data || []);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error loading requests");
    } finally {
      setLoading(false);
    }
  }

  async function fetchOrganizations() {
    try {
      setLoading(true);
      // TODO: Create GET /api/organizations endpoint in backend
      setOrganizations([
        { id: "1", companyName: "Acme Inc.", businessAddress: "123 Main St", createdAt: "2024-01-15", userCount: 5 },
        { id: "2", companyName: "Tech Corp", businessAddress: "456 Oak Ave", createdAt: "2024-02-20", userCount: 3 },
      ]);
    } catch (err) {
      setError("Error loading organizations");
    } finally {
      setLoading(false);
    }
  }

  async function fetchUsers() {
    try {
      setLoading(true);
      // TODO: Create GET /api/admin/users endpoint in backend
      setUsers([
        {
          id: 1,
          firstName: "John",
          lastName: "Doe",
          email: "john@acme.com",
          status: "ACTIVE",
          roleId: 1,
          organizationId: "1",
          role: { name: "Owner" },
          organization: { companyName: "Acme Inc." },
        },
      ]);
    } catch (err) {
      setError("Error loading users");
    } finally {
      setLoading(false);
    }
  }

  async function approveRequest(requestId: number) {
    try {
      const res = await authFetch(`/access/approve-access/${requestId}`, { method: "POST" });
      if (!res.ok) throw new Error(await readError(res, "Failed to approve"));
      const body = await res.json();
      alert(body.message || "Access approved.");
      fetchRequests();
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
      fetchRequests();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error rejecting request");
    }
  }

  const filteredRequests = requests.filter(
    (req) =>
      req.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredOrganizations = organizations.filter(
    (org) =>
      org.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      org.businessAddress?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredUsers = users.filter(
    (user) =>
      `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Clock className="w-4 h-4 text-yellow-400" />;
      case "APPROVED":
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case "REJECTED":
        return <XCircle className="w-4 h-4 text-red-400" />;
      default:
        return null;
    }
  };

  const stats = {
    totalRequests: requests.length,
    pendingRequests: requests.filter((r) => r.status === "PENDING").length,
    totalOrganizations: organizations.length,
    totalUsers: users.length,
  };

  return (
    <div className="min-h-screen bg-zinc-950 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">🚀 Super Admin Dashboard</h1>
            <p className="text-zinc-400">Manage organizations, users, and access requests</p>
          </div>
          <button
            onClick={signOut}
            className="flex items-center gap-2 rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-300 transition hover:border-zinc-500 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-purple-900 to-purple-800 p-6 rounded-lg border border-purple-700">
            <div className="flex items-center justify-between mb-2">
              <p className="text-zinc-300 text-sm">Total Requests</p>
              <Clock className="w-5 h-5 text-purple-300" />
            </div>
            <p className="text-3xl font-bold text-white">{stats.totalRequests}</p>
          </div>

          <div className="bg-gradient-to-br from-yellow-900 to-yellow-800 p-6 rounded-lg border border-yellow-700">
            <div className="flex items-center justify-between mb-2">
              <p className="text-zinc-300 text-sm">Pending</p>
              <Clock className="w-5 h-5 text-yellow-300" />
            </div>
            <p className="text-3xl font-bold text-white">{stats.pendingRequests}</p>
          </div>

          <div className="bg-gradient-to-br from-blue-900 to-blue-800 p-6 rounded-lg border border-blue-700">
            <div className="flex items-center justify-between mb-2">
              <p className="text-zinc-300 text-sm">Organizations</p>
              <Building2 className="w-5 h-5 text-blue-300" />
            </div>
            <p className="text-3xl font-bold text-white">{stats.totalOrganizations}</p>
          </div>

          <div className="bg-gradient-to-br from-green-900 to-green-800 p-6 rounded-lg border border-green-700">
            <div className="flex items-center justify-between mb-2">
              <p className="text-zinc-300 text-sm">Total Users</p>
              <Users className="w-5 h-5 text-green-300" />
            </div>
            <p className="text-3xl font-bold text-white">{stats.totalUsers}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-zinc-700">
          <button
            onClick={() => setActiveTab("requests")}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === "requests"
                ? "text-purple-400 border-b-2 border-purple-400"
                : "text-zinc-400 hover:text-zinc-300"
            }`}
          >
            📋 Access Requests
          </button>
          <button
            onClick={() => setActiveTab("organizations")}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === "organizations"
                ? "text-purple-400 border-b-2 border-purple-400"
                : "text-zinc-400 hover:text-zinc-300"
            }`}
          >
            🏢 Organizations
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === "users"
                ? "text-purple-400 border-b-2 border-purple-400"
                : "text-zinc-400 hover:text-zinc-300"
            }`}
          >
            👥 Users
          </button>
        </div>

        {/* Search Bar */}
        <div className="mb-6 flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-zinc-500" />
            <input
              type="text"
              placeholder="Search by name, email, or company..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-700 pl-10 pr-4 py-2 rounded-lg text-white placeholder-zinc-500 focus:border-purple-500 focus:outline-none"
            />
          </div>
          {activeTab === "requests" && (
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-zinc-900 border border-zinc-700 px-4 py-2 rounded-lg text-white focus:border-purple-500 focus:outline-none"
            >
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          )}
        </div>

        {error && (
          <div className="bg-red-900 text-red-100 p-4 rounded-lg mb-6">
            ❌ {error}
          </div>
        )}

        {loading && (
          <div className="text-center text-zinc-400 py-12">⏳ Loading...</div>
        )}

        {/* Requests Tab */}
        {!loading && activeTab === "requests" && (
          <>
            {filteredRequests.length === 0 ? (
              <div className="text-center text-zinc-400 py-12">
                No {filterStatus.toLowerCase()} requests found
              </div>
            ) : (
              <div className="overflow-x-auto bg-zinc-900 rounded-lg border border-zinc-800">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-zinc-700 bg-zinc-800">
                      <th className="text-left px-6 py-4 text-zinc-300 font-semibold">Name</th>
                      <th className="text-left px-6 py-4 text-zinc-300 font-semibold">Email</th>
                      <th className="text-left px-6 py-4 text-zinc-300 font-semibold">Role</th>
                      <th className="text-left px-6 py-4 text-zinc-300 font-semibold">Company</th>
                      <th className="text-left px-6 py-4 text-zinc-300 font-semibold">Date</th>
                      <th className="text-left px-6 py-4 text-zinc-300 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRequests.map((req) => (
                      <tr key={req.id} className="border-b border-zinc-700 hover:bg-zinc-800">
                        <td className="px-6 py-4 text-white font-medium">
                          {req.firstName} {req.lastName}
                        </td>
                        <td className="px-6 py-4 text-zinc-300">{req.email}</td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 bg-purple-900 text-purple-200 rounded-full text-sm">
                            {req.requestedRole}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-zinc-300">{req.companyName || "-"}</td>
                        <td className="px-6 py-4 text-zinc-400 text-sm">
                          {new Date(req.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          {filterStatus === "PENDING" && (
                            <div className="flex gap-2">
                              <button
                                onClick={() => approveRequest(req.id)}
                                className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm font-medium transition"
                              >
                                ✓ Approve
                              </button>
                              <button
                                onClick={() => rejectRequest(req.id)}
                                className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm font-medium transition"
                              >
                                ✕ Reject
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {/* Organizations Tab */}
        {!loading && activeTab === "organizations" && (
          <>
            {filteredOrganizations.length === 0 ? (
              <div className="text-center text-zinc-400 py-12">No organizations found</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredOrganizations.map((org) => (
                  <div key={org.id} className="bg-zinc-900 p-6 rounded-lg border border-zinc-800 hover:border-zinc-700">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-white">{org.companyName}</h3>
                        <p className="text-sm text-zinc-400">{org.businessAddress}</p>
                      </div>
                      <Building2 className="w-6 h-6 text-blue-400" />
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-zinc-400">Users: <span className="text-white font-semibold">{org.userCount || 0}</span></span>
                      <span className="text-zinc-500">{new Date(org.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Users Tab */}
        {!loading && activeTab === "users" && (
          <>
            {filteredUsers.length === 0 ? (
              <div className="text-center text-zinc-400 py-12">No users found</div>
            ) : (
              <div className="overflow-x-auto bg-zinc-900 rounded-lg border border-zinc-800">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-zinc-700 bg-zinc-800">
                      <th className="text-left px-6 py-4 text-zinc-300 font-semibold">Name</th>
                      <th className="text-left px-6 py-4 text-zinc-300 font-semibold">Email</th>
                      <th className="text-left px-6 py-4 text-zinc-300 font-semibold">Role</th>
                      <th className="text-left px-6 py-4 text-zinc-300 font-semibold">Organization</th>
                      <th className="text-left px-6 py-4 text-zinc-300 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr key={user.id} className="border-b border-zinc-700 hover:bg-zinc-800">
                        <td className="px-6 py-4 text-white font-medium">
                          {user.firstName} {user.lastName}
                        </td>
                        <td className="px-6 py-4 text-zinc-300">{user.email}</td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 bg-purple-900 text-purple-200 rounded-full text-sm">
                            {user.role?.name || "User"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-zinc-300">
                          {user.organization?.companyName || "-"}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            user.status === "ACTIVE"
                              ? "bg-green-900 text-green-200"
                              : "bg-red-900 text-red-200"
                          }`}>
                            {user.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
