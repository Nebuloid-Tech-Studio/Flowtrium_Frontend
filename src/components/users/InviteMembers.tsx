"use client";

import { Loader2, Mail, RotateCw, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import { authFetch } from "@/lib/utils";

export interface PendingInvitation {
  id: string;
  email: string;
  role: string | null;
  invitedBy: string | null;
  expiresAt: string;
  expired: boolean;
}

/**
 * The roles the signed-in person may invite someone into. The server decides the list
 * (Owners get more than Managers), so it always matches what the server will accept.
 */
function useInvitableRoles(enabled: boolean): string[] {
  const [roles, setRoles] = useState<string[]>([]);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    authFetch("/invitations/roles")
      .then(async (res) => {
        if (!res.ok || cancelled) return;
        const body = await res.json();
        setRoles(body.data?.roles ?? []);
      })
      .catch(() => {
        // The dialog shows its own message when no roles are available.
      });
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return roles;
}

async function readError(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    return body.errors?.[0] || body.message || fallback;
  } catch {
    return fallback;
  }
}

export function InviteMemberModal({
  open,
  onClose,
  onInvited,
}: {
  open: boolean;
  onClose: () => void;
  onInvited: () => void;
}) {
  const roles = useInvitableRoles(open);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<string>("Employee");

  // Fall back to the first offered role if the remembered one isn't in the list.
  useEffect(() => {
    if (roles.length > 0 && !roles.includes(role)) {
      setRole(roles.includes("Employee") ? "Employee" : roles[0]);
    }
  }, [roles, role]);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!open) return;
    setEmail("");
    setRole("Employee");
    setError("");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !sending) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, sending]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSending(true);
    try {
      const res = await authFetch("/invitations", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), role }),
      });
      if (!res.ok) throw new Error(await readError(res, "Could not send the invitation"));
      onInvited();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the invitation");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <button
        type="button"
        className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
        aria-label="Close"
        onClick={() => !sending && onClose()}
      />
      <div role="dialog" aria-modal="true" className="relative flex w-[460px] flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between px-6 pt-6">
          <div>
            <h3 className="text-[18px] font-bold text-[#111827]">Invite a team member</h3>
            <p className="mt-1 text-[13px] text-[#6B7280]">
              They&apos;ll get an email with a link to join your organization.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={sending}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#6B7280] transition-colors hover:bg-gray-50 disabled:opacity-50"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-6 pb-6 pt-5">
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-medium text-[#374151]">Email address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="h-[40px] rounded-lg border border-[#D8DCE8] px-3 text-[14px] text-[#111827] outline-none focus:border-[#030526]"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-medium text-[#374151]">Role</span>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="h-[40px] rounded-lg border border-[#D8DCE8] bg-white px-3 text-[14px] text-[#111827] outline-none focus:border-[#030526]"
            >
              {roles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>

          {error && (
            <p className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[13px] text-[#DC2626]">{error}</p>
          )}

          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={sending}
              className="inline-flex h-[38px] items-center rounded-lg border border-[#D8DCE8] bg-white px-5 text-[13px] font-medium text-[#5F6799] transition-colors hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sending || !email.trim()}
              className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#030526] px-5 text-[13px] font-medium text-white transition-colors hover:bg-[#1a1d30] disabled:opacity-50"
            >
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
              {sending ? "Sending..." : "Send invitation"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/** Remount with a new `key` to reload the list after sending an invitation. */
export function PendingInvitationsCard() {
  const [invitations, setInvitations] = useState<PendingInvitation[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await authFetch("/invitations");
      if (!res.ok) return;
      const body = await res.json();
      setInvitations(body.data || []);
    } catch {
      // The list is supplementary; the users table still works without it.
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function act(invitation: PendingInvitation, action: "resend" | "cancel") {
    if (action === "cancel" && !confirm(`Cancel the invitation for ${invitation.email}?`)) return;
    setBusyId(invitation.id);
    try {
      const res = await authFetch(
        action === "resend" ? `/invitations/${invitation.id}/resend` : `/invitations/${invitation.id}`,
        { method: action === "resend" ? "POST" : "DELETE" },
      );
      if (!res.ok) throw new Error(await readError(res, "Something went wrong"));
      if (action === "resend") alert(`Invitation resent to ${invitation.email}.`);
      await load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusyId(null);
    }
  }

  if (invitations.length === 0) return null;

  return (
    <Card className="p-0">
      <div className="border-b border-[#D9DBEA] px-4 py-3">
        <h3 className="text-[13px] font-semibold text-[#080D69]">Pending invitations ({invitations.length})</h3>
      </div>
      <ul>
        {invitations.map((inv) => {
          const canManage = inv.role !== null;
          return (
            <li
              key={inv.id}
              className="flex items-center gap-3 border-b border-[#D9DBEA]/50 px-4 py-2.5 last:border-0"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-medium text-[#080D69]">{inv.email}</p>
                <p className="text-[11px] text-[#5F6799]">
                  {inv.role}
                  {inv.invitedBy ? ` · invited by ${inv.invitedBy}` : ""}
                </p>
              </div>
              <Badge variant={inv.expired ? "danger" : "warning"}>{inv.expired ? "Expired" : "Pending"}</Badge>
              {canManage && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={busyId === inv.id}
                    onClick={() => act(inv, "resend")}
                    className="inline-flex h-7 items-center gap-1 rounded-md border border-[#D9DBEA] px-2.5 text-[11px] font-medium text-[#5F6799] transition-colors hover:bg-gray-50 disabled:opacity-50"
                  >
                    <RotateCw className="h-3 w-3" />
                    Resend
                  </button>
                  <button
                    type="button"
                    disabled={busyId === inv.id}
                    onClick={() => act(inv, "cancel")}
                    className="inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-medium text-[#EF4444] transition-colors hover:bg-[#EF44441A] disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
