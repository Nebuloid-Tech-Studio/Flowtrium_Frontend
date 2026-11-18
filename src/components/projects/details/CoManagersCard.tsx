"use client";

import { useState } from "react";
import {
  NO_PERMISSIONS,
  PERMISSION_LABELS,
  type CoManagerPermissions,
  useCoManagerActions,
  useCoManagerCandidates,
  useCoManagers,
  useDeletionRequests,
} from "@/hooks/use-project-co-managers";

function messageOf(err: unknown): string {
  return (
    (err as { message?: string })?.message || "Something went wrong. Please try again."
  );
}

function PermissionBoxes({
  value,
  disabled,
  onChange,
}: {
  value: CoManagerPermissions;
  disabled: boolean;
  onChange: (next: CoManagerPermissions) => void;
}) {
  const allOn = PERMISSION_LABELS.every((p) => value[p.key]);
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 text-[12px] text-[#374151]">
      {PERMISSION_LABELS.map((p) => (
        <label key={p.key} className="inline-flex items-center gap-1.5">
          <input
            type="checkbox"
            checked={value[p.key]}
            disabled={disabled}
            onChange={(e) => onChange({ ...value, [p.key]: e.target.checked })}
            className="h-3.5 w-3.5 accent-[#5665F8]"
          />
          {p.label}
        </label>
      ))}
      {!disabled && (
        <button
          type="button"
          onClick={() =>
            onChange(
              PERMISSION_LABELS.reduce(
                (acc, p) => ({ ...acc, [p.key]: !allOn }),
                { ...NO_PERMISSIONS },
              ),
            )
          }
          className="font-medium text-[#5665F8] hover:underline"
        >
          {allOn ? "Clear all" : "Select all"}
        </button>
      )}
    </div>
  );
}

export function CoManagersCard({
  projectId,
  managerId,
  viewerId,
  viewerRole,
}: {
  projectId: string;
  managerId: number | null;
  viewerId: number | null;
  viewerRole: string | null;
}) {
  const isOwner = viewerRole === "OWNER";
  const isProjectManager = viewerId !== null && viewerId === managerId;
  const manages = isOwner || isProjectManager;

  const coManagers = useCoManagers(projectId);
  const deletion = useDeletionRequests(projectId);
  const actions = useCoManagerActions(projectId);
  const candidatesQuery = useCoManagerCandidates(projectId, manages);
  const candidates = candidatesQuery.data ?? [];
  const usersLoading = candidatesQuery.isLoading;

  const [userId, setUserId] = useState("");
  const [newPerms, setNewPerms] = useState<CoManagerPermissions>({ ...NO_PERMISSIONS });
  const [error, setError] = useState<string | null>(null);

  const list = coManagers.data ?? [];

  const pending = (deletion.data ?? []).find((r) => r.status === "PENDING");

  function run(fn: () => void) {
    setError(null);
    fn();
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] font-medium text-[#DC2626]">
          {error}
        </div>
      )}

      <section className="rounded-xl border border-[#E5E7EB] bg-white p-5">
        <h3 className="mb-3 text-[14px] font-semibold text-[#111827]">Co-managers</h3>

        {coManagers.isLoading ? (
          <div className="h-16 animate-pulse rounded-lg bg-gray-100" />
        ) : list.length === 0 ? (
          <p className="text-[13px] text-[#6B7280]">No co-managers on this project.</p>
        ) : (
          <ul className="divide-y divide-[#F3F4F6]">
            {list.map((c) => (
              <li key={c.userId} className="space-y-2 py-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-[#111827]">{c.name ?? "Unknown"}</p>
                    <p className="truncate text-[12px] text-[#6B7280]">{c.email}</p>
                  </div>
                  {manages && (
                    <button
                      type="button"
                      disabled={actions.remove.isPending}
                      onClick={() =>
                        run(() =>
                          actions.remove.mutate(c.userId, {
                            onError: (err) => setError(messageOf(err)),
                          }),
                        )
                      }
                      className="shrink-0 text-[12px] font-medium text-[#DC2626] hover:underline disabled:opacity-50"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <PermissionBoxes
                  value={c.permissions}
                  disabled={!manages || actions.update.isPending}
                  onChange={(next) =>
                    run(() =>
                      actions.update.mutate(
                        { userId: c.userId, permissions: next },
                        { onError: (err) => setError(messageOf(err)) },
                      ),
                    )
                  }
                />
              </li>
            ))}
          </ul>
        )}

        {manages && (
          <form
            className="mt-4 space-y-3 border-t border-[#F3F4F6] pt-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!userId) return;
              run(() =>
                actions.add.mutate(
                  { userId: Number(userId), permissions: newPerms },
                  {
                    onSuccess: () => {
                      setUserId("");
                      setNewPerms({ ...NO_PERMISSIONS });
                    },
                    onError: (err) => setError(messageOf(err)),
                  },
                ),
              );
            }}
          >
            <label htmlFor="co-manager-person" className="block text-[12px] font-medium text-[#374151]">
              Add a co-manager
            </label>
            <select
              id="co-manager-person"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              disabled={usersLoading || actions.add.isPending}
              className="h-10 w-full rounded-lg border border-[#D9DBEA] bg-white px-3 text-[13px] outline-none focus:border-[#5665F8] disabled:opacity-50"
            >
              <option value="">
                {usersLoading
                  ? "Loading people..."
                  : candidates.length === 0
                    ? "No other Managers to add"
                    : "Choose a Manager"}
              </option>
              {candidates.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.name?.trim() || c.email || `Person #${c.id}`}
                </option>
              ))}
            </select>
            <PermissionBoxes
              value={newPerms}
              disabled={actions.add.isPending}
              onChange={setNewPerms}
            />
            <button
              type="submit"
              disabled={!userId || actions.add.isPending}
              className="inline-flex h-10 items-center rounded-lg bg-[#030526] px-5 text-[13px] font-medium text-white hover:bg-[#0a0f3a] disabled:opacity-50"
            >
              {actions.add.isPending ? "Adding..." : "Add co-manager"}
            </button>
          </form>
        )}
      </section>

      <section className="rounded-xl border border-[#E5E7EB] bg-white p-5">
        <h3 className="mb-3 text-[14px] font-semibold text-[#111827]">Delete project</h3>

        {isProjectManager && !pending && (
          <div className="space-y-2">
            <p className="text-[13px] text-[#6B7280]">
              Deleting a project is the Owner&apos;s decision. Send a request and the Owner will approve or reject it.
            </p>
            <button
              type="button"
              disabled={actions.requestDeletion.isPending}
              onClick={() =>
                run(() =>
                  actions.requestDeletion.mutate(undefined, {
                    onError: (err) => setError(messageOf(err)),
                  }),
                )
              }
              className="inline-flex h-9 items-center rounded-lg border border-[#FECACA] bg-white px-4 text-[13px] font-medium text-[#DC2626] hover:bg-[#FEF2F2] disabled:opacity-50"
            >
              Request deletion
            </button>
          </div>
        )}

        {isProjectManager && pending && (
          <p className="text-[13px] text-[#6B7280]">A deletion request is waiting for the Owner.</p>
        )}

        {isOwner && (
          <div className="space-y-2">
            {!pending && <p className="text-[13px] text-[#6B7280]">No deletion request is waiting.</p>}
            {pending && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#FFF7ED] px-4 py-3">
                <p className="text-[13px] font-medium text-[#9A3412]">
                  The project manager asked to delete this project.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={actions.decideDeletion.isPending}
                    onClick={() => {
                      if (
                        window.confirm(
                          "Delete this project permanently? Its tasks, files and history are removed.",
                        )
                      ) {
                        run(() =>
                          actions.decideDeletion.mutate(
                            { requestId: pending.id, approve: true },
                            { onError: (err) => setError(messageOf(err)) },
                          ),
                        );
                      }
                    }}
                    className="h-9 rounded-lg bg-[#DC2626] px-4 text-[13px] font-medium text-white hover:bg-[#B91C1C] disabled:opacity-50"
                  >
                    Approve deletion
                  </button>
                  <button
                    type="button"
                    disabled={actions.decideDeletion.isPending}
                    onClick={() =>
                      run(() =>
                        actions.decideDeletion.mutate(
                          { requestId: pending.id, approve: false },
                          { onError: (err) => setError(messageOf(err)) },
                        ),
                      )
                    }
                    className="h-9 rounded-lg border border-[#D8DCE8] bg-white px-4 text-[13px] font-medium text-[#374151] hover:bg-gray-50 disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {!isOwner && !isProjectManager && (
          <p className="text-[13px] text-[#6B7280]">Only the project manager can request deletion.</p>
        )}
      </section>
    </div>
  );
}
