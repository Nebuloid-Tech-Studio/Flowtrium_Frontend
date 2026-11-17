"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, RotateCcw, Search, ShieldCheck, X } from "lucide-react";
import Link from "next/link";
import { authFetch } from "@/lib/utils";
import { invalidatePermissions } from "@/hooks/use-permissions";
import type { AccessLevel } from "@/modules/users-permissions/types/permission";
import type { User } from "@/types/user";

type PermissionRow = {
  permissionId: number;
  permissionDisplayName: string;
  moduleDisplayName: string;
  roleAccessLevel: AccessLevel;
  overrideAccessLevel: AccessLevel | null;
  accessLevel: AccessLevel;
};
type UserAccess = {
  user: { id: number; name: string; roleId: number };
  role: { name: string };
  permissions: PermissionRow[];
};
const levelLabels: Record<AccessLevel, string> = {
  FULL: "Full access", VIEW: "View only", CREATE_UPDATE: "Create / update", NONE: "No access",
};

export default function UserPermissionsDialog({ user, onClose }: { user: User; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const queryClient = useQueryClient();
  const [changes, setChanges] = useState<Record<string, AccessLevel | null>>({});
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const query = useQuery({
    queryKey: ["user-permissions", user.id],
    queryFn: async (): Promise<UserAccess> => {
      const response = await authFetch(`/users/${user.id}/permissions`);
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Unable to load permissions.");
      return body.data;
    },
    staleTime: 0,
    refetchOnWindowFocus: false,
  });

  useEffect(() => { dialogRef.current?.showModal(); }, []);

  function valueFor(permission: PermissionRow) {
    return Object.hasOwn(changes, permission.permissionId) ? changes[permission.permissionId] : permission.overrideAccessLevel;
  }

  function change(permission: PermissionRow, value: AccessLevel | null) {
    setChanges((previous) => {
      const next = { ...previous };
      if (value === permission.overrideAccessLevel) delete next[permission.permissionId];
      else next[permission.permissionId] = value;
      return next;
    });
    setMessage("");
  }

  async function save() {
    if (!query.data) return;
    setSaving(true);
    setSaveError("");
    setMessage("");
    try {
      const response = await authFetch(`/users/${user.id}/permissions`, {
        method: "PATCH",
        body: JSON.stringify({
          roleId: query.data.user.roleId,
          permissions: Object.entries(changes).map(([permissionId, accessLevel]) => ({ permissionId: Number(permissionId), accessLevel })),
        }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Unable to save permissions.");
      setChanges({});
      await query.refetch();
      await queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      invalidatePermissions();
      setMessage("Permissions saved for this user.");
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Unable to save permissions.");
    } finally { setSaving(false); }
  }

  const rows = query.data?.permissions ?? [];
  const modules = [...new Set(rows.map((row) => row.moduleDisplayName))];
  const overrideCount = rows.filter((row) => valueFor(row) !== null).length;
  const dirty = Object.keys(changes).length > 0;

  return (
    <dialog ref={dialogRef} onCancel={(event) => { event.preventDefault(); if (!saving) onClose(); }}
      className="m-auto max-h-[90vh] w-[min(960px,calc(100vw-32px))] rounded-2xl border border-[#E5E7EB] bg-white p-0 text-[#111827] shadow-xl backdrop:bg-black/40 backdrop:backdrop-blur-sm">
      <div className="sticky top-0 z-10 border-b border-[#E5E7EB] bg-white px-6 py-5">
        <div className="flex items-start justify-between gap-4">
          <div><h2 className="flex items-center gap-2 text-lg font-semibold"><ShieldCheck size={20} className="text-[#4F46E5]" />Permissions for {user.name}</h2><p className="mt-1 text-xs text-[#6B7280]">Customize access for this person. Use role default to follow workspace-wide changes.</p></div>
          <button type="button" disabled={saving} onClick={onClose} aria-label="Close permissions" className="rounded-lg border p-2 disabled:opacity-50"><X size={16} /></button>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#F6F7FB] px-3 py-2 text-xs">
          <span>Role <strong>{query.data?.role.name ?? user.role?.name}</strong> · {overrideCount} overrides</span>
          <Link href="/settings/users-permissions" className="font-medium text-[#4F46E5]">Workspace role permissions →</Link>
        </div>
      </div>
      <div className="px-6 py-4">
        {query.isPending && <p className="flex items-center gap-2 py-10 text-sm"><Loader2 className="animate-spin" size={18} />Loading permissions…</p>}
        {query.error && <div role="alert" className="py-6 text-sm text-red-600">{query.error.message}<button type="button" onClick={() => query.refetch()} className="ml-3 underline">Retry</button></div>}
        {query.data && <>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <label className="flex flex-1 items-center gap-2 rounded-lg border border-[#D9DBEA] px-3"><Search size={15} className="text-[#6B7280]" /><input aria-label="Search permissions" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search modules or permissions" className="h-9 w-full min-w-0 text-xs outline-none" /></label>
            <button type="button" disabled={saving || overrideCount === 0} onClick={() => {
              setChanges(Object.fromEntries(rows.filter((row) => row.overrideAccessLevel !== null).map((row) => [row.permissionId, null])));
              setMessage("");
            }} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-xs disabled:opacity-40"><RotateCcw size={14} />Use role defaults</button>
          </div>
          <p className="mb-4 text-xs leading-relaxed text-[#6B7280]">Overrides take precedence over the role for this user. Project membership and task ownership determine which records they can work with.</p>
          {modules.map((module) => {
            const visibleRows = rows.filter((row) => row.moduleDisplayName === module && `${module} ${row.permissionDisplayName}`.toLowerCase().includes(search.toLowerCase()));
            if (!visibleRows.length) return null;
            return <section key={module} className="mb-3 overflow-hidden rounded-xl border border-[#E5E7EB]">
              <h3 className="bg-[#F6F7FB] px-4 py-3 text-sm font-semibold">{module}</h3>
              {visibleRows.map((permission) => {
                const override = valueFor(permission);
                const effective = override ?? permission.roleAccessLevel;
                return <div key={permission.permissionId} className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F3F7] px-4 py-3">
                  <div><label htmlFor={`user-permission-${permission.permissionId}`} className="text-xs font-medium">{permission.permissionDisplayName}</label><p className="mt-1 text-[11px] text-[#6B7280]">Role default · {levelLabels[permission.roleAccessLevel]}</p></div>
                  <div className="flex items-center gap-3"><span className={`text-[11px] ${override !== null ? "text-[#4F46E5]" : "text-[#6B7280]"}`}>{override !== null ? "Override" : "Inherited"} · {levelLabels[effective]}</span>
                    <select id={`user-permission-${permission.permissionId}`} value={override ?? "INHERIT"} disabled={saving} onChange={(event) => change(permission, event.target.value === "INHERIT" ? null : event.target.value as AccessLevel)} className="h-9 w-40 rounded-lg border border-[#D9DBEA] bg-white px-2 text-xs">
                      <option value="INHERIT">Use role default</option>
                      {Object.entries(levelLabels).map(([level, label]) => <option key={level} value={level}>{label}</option>)}
                    </select>
                  </div>
                </div>;
              })}
            </section>;
          })}
          {!rows.some((row) => `${row.moduleDisplayName} ${row.permissionDisplayName}`.toLowerCase().includes(search.toLowerCase())) && <p className="py-6 text-center text-sm text-[#6B7280]">No matching permissions.</p>}
        </>}
      </div>
      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] bg-white px-6 py-4">
        <div aria-live="polite" className="text-xs"><span className="text-red-600">{saveError}</span><span className="text-green-700">{message}</span>{!message && !saveError && dirty && <span className="text-[#6B7280]">{Object.keys(changes).length} unsaved changes</span>}</div>
        <div className="flex gap-3"><button type="button" disabled={saving} onClick={onClose} className="rounded-lg border px-4 py-2 text-xs">Close</button><button type="button" onClick={save} disabled={saving || !dirty || !query.data || query.isFetching} className="rounded-lg bg-[#030526] px-4 py-2 text-xs font-medium text-white disabled:opacity-40">{saving ? "Saving…" : "Save permissions"}</button></div>
      </div>
    </dialog>
  );
}
