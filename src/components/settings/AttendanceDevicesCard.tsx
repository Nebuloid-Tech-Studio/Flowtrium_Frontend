"use client";

import { useQuery } from "@tanstack/react-query";
import { Monitor, Plus } from "lucide-react";
import { type FormEvent, useState } from "react";
import {
  getDeviceAgents,
  registerDeviceAgent,
  revokeDeviceAgent,
  updateDeviceAgent,
} from "@/services/attendance.service";
import type { DeviceAgent, DeviceType } from "@/types/attendance";

export default function AttendanceDevicesCard({
  canRevoke,
}: {
  canRevoke: boolean;
}) {
  const devices = useQuery({
    queryKey: ["attendance-devices"],
    queryFn: getDeviceAgents,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
  const [name, setName] = useState("");
  const [deviceType, setDeviceType] = useState<DeviceType>("DESKTOP");
  // Credentials stay only in component memory; never in browser storage or a query cache.
  const [credentials, setCredentials] = useState<{
    agentKey: string;
    agentSecret: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [confirmRevoke, setConfirmRevoke] = useState<string | null>(null);

  async function run(action: () => Promise<unknown>, message: string) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
      setNotice(message);
      await devices.refetch();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update devices");
    } finally {
      setBusy(false);
    }
  }
  function register(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      const result = await registerDeviceAgent({
        name: name.trim(),
        deviceType,
      });
      setCredentials({
        agentKey: result.agentKey,
        agentSecret: result.agentSecret,
      });
      setName("");
    }, "Device registered. Save its credentials below.");
  }
  function rename(device: DeviceAgent) {
    void run(async () => {
      await updateDeviceAgent(device.id, { name: newName.trim() });
      setEditing(null);
    }, "Device renamed.");
  }

  return (
    <section
      id="attendance-devices"
      className="scroll-mt-6 rounded-xl border border-[#E5E7EB] bg-white p-5"
    >
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
          <Monitor className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-semibold text-gray-900">Attendance devices</h2>
          <p className="mt-1 text-sm text-gray-500">
            Register the desktop, mobile, and kiosk apps your team uses to clock
            in.
          </p>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error}
        </p>
      )}
      {notice && (
        <output className="mt-4 block text-sm text-green-700">{notice}</output>
      )}
      {credentials ? (
        <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <h3 className="text-sm font-semibold text-amber-900">
            Save these credentials now
          </h3>
          <p className="mt-1 text-sm text-amber-900">
            The secret is shown once. Enter both values into the registered
            device app. Keep the secret private.
          </p>
          <label className="mt-3 block text-xs font-medium text-amber-900">
            Agent key
            <input
              readOnly
              value={credentials.agentKey}
              onFocus={(event) => event.target.select()}
              className="mt-1 w-full rounded border border-amber-200 bg-white px-3 py-2 font-mono text-xs"
            />
          </label>
          <label className="mt-3 block text-xs font-medium text-amber-900">
            Agent secret
            <input
              readOnly
              value={credentials.agentSecret}
              onFocus={(event) => event.target.select()}
              className="mt-1 w-full rounded border border-amber-200 bg-white px-3 py-2 font-mono text-xs"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              setCredentials(null);
              setNotice("");
            }}
            className="mt-4 rounded-lg bg-amber-900 px-4 py-2 text-sm text-white"
          >
            I saved the credentials
          </button>
        </div>
      ) : (
        <form
          onSubmit={register}
          className="mt-5 flex flex-wrap items-end gap-3"
        >
          <label className="min-w-48 flex-1 text-xs text-gray-600">
            Device name
            <input
              required
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Reception kiosk"
              className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
            />
          </label>
          <label className="text-xs text-gray-600">
            Device type
            <select
              value={deviceType}
              onChange={(event) =>
                setDeviceType(event.target.value as DeviceType)
              }
              className="mt-1 block rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
            >
              <option value="DESKTOP">Desktop</option>
              <option value="MOBILE">Mobile</option>
              <option value="KIOSK">Kiosk</option>
            </select>
          </label>
          <button
            type="submit"
            disabled={busy || !name.trim()}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            {busy ? "Saving…" : "Register device"}
          </button>
        </form>
      )}
      <div className="mt-5 divide-y divide-gray-100 border-t border-gray-100">
        {devices.isLoading ? (
          <p className="py-5 text-sm text-gray-500">Loading devices…</p>
        ) : devices.error ? (
          <div className="py-5">
            <p role="alert" className="text-sm text-red-600">
              {devices.error.message}
            </p>
            <button
              type="button"
              onClick={() => void devices.refetch()}
              className="mt-2 text-sm text-indigo-600"
            >
              Try again
            </button>
          </div>
        ) : !devices.data?.length ? (
          <p className="py-5 text-sm text-gray-500">
            No devices registered yet. Register a device to begin collecting
            attendance.
          </p>
        ) : (
          devices.data.map((device) => (
            <div
              key={device.id}
              className="flex flex-wrap items-center justify-between gap-3 py-4"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-medium text-gray-900">
                    {device.name}
                  </h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${device.revokedAt ? "bg-red-50 text-red-700" : device.isActive ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}
                  >
                    {device.revokedAt
                      ? "Revoked"
                      : device.isActive
                        ? "Active"
                        : "Inactive"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  {device.deviceType} · Last seen:{" "}
                  {device.lastSeenAt
                    ? new Date(device.lastSeenAt).toLocaleString()
                    : "Never"}
                </p>
                <p className="mt-1 break-all font-mono text-xs text-gray-400">
                  {device.agentKey}
                </p>
              </div>
              {!device.revokedAt && (
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  {editing === device.id ? (
                    <form
                      onSubmit={(event) => {
                        event.preventDefault();
                        rename(device);
                      }}
                      className="flex gap-2"
                    >
                      <input
                        aria-label="New device name"
                        required
                        maxLength={100}
                        value={newName}
                        onChange={(event) => setNewName(event.target.value)}
                        className="w-40 rounded-lg border px-2 py-1"
                      />
                      <button
                        type="submit"
                        disabled={busy || !newName.trim()}
                        className="text-indigo-600 disabled:opacity-50"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditing(null)}
                        className="text-gray-500"
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setEditing(device.id);
                        setNewName(device.name);
                      }}
                      className="text-indigo-600 disabled:opacity-50"
                    >
                      Rename
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void run(
                        () =>
                          updateDeviceAgent(device.id, {
                            isActive: !device.isActive,
                          }),
                        device.isActive
                          ? "Device deactivated."
                          : "Device activated.",
                      )
                    }
                    className="text-gray-600 disabled:opacity-50"
                  >
                    {device.isActive ? "Deactivate" : "Activate"}
                  </button>
                  {canRevoke &&
                    (confirmRevoke === device.id ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-red-700">
                          Permanently revoke?
                        </span>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            void run(async () => {
                              await revokeDeviceAgent(device.id);
                              setConfirmRevoke(null);
                            }, "Device permanently revoked.")
                          }
                          className="font-medium text-red-600 disabled:opacity-50"
                        >
                          Revoke
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRevoke(null)}
                          className="text-gray-500"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setConfirmRevoke(device.id)}
                        className="text-red-600 disabled:opacity-50"
                      >
                        Revoke
                      </button>
                    ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </section>
  );
}
