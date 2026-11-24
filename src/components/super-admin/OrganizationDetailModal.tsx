"use client";

import { Loader2, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { authFetch } from "@/lib/utils";

// UNTESTED. Step 3 of the WorkZen licensing rollout. The license endpoints answer 503 until the backend
// migration and model registration are applied; the popup then shows the license as unavailable.

type OrganizationStatus = "ACTIVE" | "INACTIVE";
type LicenseDisplayStatus = "ENABLED" | "DISABLED" | "UNAVAILABLE";

interface OrganizationDetail {
  id: string;
  companyName: string;
  businessAddress?: string | null;
  status: OrganizationStatus;
  deletionScheduledFor?: string | null;
  createdAt: string;
  userCount: number;
  owner: { id: number; firstName: string; lastName: string; email: string; status: string } | null;
  workzenLicense: { status: LicenseDisplayStatus };
}

interface WorkzenLicense {
  feature: "WORKZEN";
  status: "ENABLED" | "DISABLED";
  grantedAt: string | null;
  revokedAt: string | null;
  /**
   * Tracking screen access (UNTESTED). `globalMode` true means every WorkZen-licensed Owner already has Tracking, so no
   * per-organization control is shown. Absent when the server does not report it.
   */
  tracking?: {
    globalMode: boolean;
    status: "ENABLED" | "DISABLED";
    grantedAt: string | null;
    revokedAt: string | null;
  };
  liveScreens?: {
    status: "ENABLED" | "DISABLED";
    grantedAt: string | null;
    revokedAt: string | null;
  };
}

interface OrganizationDetailModalProps {
  organizationId: string;
  onClose: () => void;
  /** Called after a license change so the page can refresh its lists. */
  onChanged: () => void;
}

async function readMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    return body.message || fallback;
  } catch {
    return fallback;
  }
}

function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function OrganizationDetailModal({
  organizationId,
  onClose,
  onChanged,
}: OrganizationDetailModalProps) {
  const [detail, setDetail] = useState<OrganizationDetail | null>(null);
  const [license, setLicense] = useState<WorkzenLicense | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [detailRes, licenseRes] = await Promise.all([
        authFetch(`/admin/organizations/${organizationId}`),
        authFetch(`/admin/organizations/${organizationId}/entitlements`),
      ]);
      if (!detailRes.ok) throw new Error(await readMessage(detailRes, "Could not load the organization."));
      setDetail((await detailRes.json()).data as OrganizationDetail);

      if (licenseRes.ok) {
        setLicense((await licenseRes.json()).data as WorkzenLicense);
      } else {
        setLicense(null);
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Could not load the organization.");
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !saving) onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose, saving]);

  async function changeAccess(enable: boolean) {
    // Ignore repeated clicks while a change is in flight.
    if (saving || !detail) return;
    const message = enable
      ? `Enable WorkZen + Attendance for ${detail.companyName}? Their Work & Time features will become available.`
      : `Disable WorkZen + Attendance for ${detail.companyName}? Their Work & Time features will be locked. Their existing WorkZen connection is not changed by this.`;
    if (!window.confirm(message)) return;

    setSaving(true);
    setFeedback(null);
    try {
      const res = await authFetch(`/admin/organizations/${organizationId}/entitlements/WORKZEN`, {
        method: "PUT",
        body: JSON.stringify({ enabled: enable }),
      });
      if (!res.ok) throw new Error(await readMessage(res, "The change was not saved. Nothing was changed."));
      setFeedback({
        type: "success",
        message: enable ? "WorkZen + Attendance enabled." : "WorkZen + Attendance disabled.",
      });
      const refreshed = await authFetch(`/admin/organizations/${organizationId}/entitlements`);
      if (refreshed.ok) setLicense((await refreshed.json()).data as WorkzenLicense);
      onChanged();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "The change was not saved. Nothing was changed.",
      });
    } finally {
      setSaving(false);
    }
  }

  const [trackingFeedback, setTrackingFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [liveFeedback, setLiveFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  async function changeLiveScreens(enable: boolean) {
    if (saving || !detail) return;
    const message = enable
      ? `Enable Live Screens for ${detail.companyName}?`
      : `Disable Live Screens for ${detail.companyName}? Active viewing sessions will be stopped.`;
    if (!window.confirm(message)) return;
    setSaving(true);
    setLiveFeedback(null);
    try {
      const res = await authFetch(`/admin/organizations/${organizationId}/entitlements/WORKZEN_LIVE_SCREENS`, {
        method: "PUT",
        body: JSON.stringify({ enabled: enable }),
      });
      if (!res.ok) throw new Error(await readMessage(res, "The change could not be saved."));
      setLicense(null);
      const refreshed = await authFetch(`/admin/organizations/${organizationId}/entitlements`);
      if (!refreshed.ok) {
        throw new Error("Access changed, but the latest status could not be loaded. Reopen this organization.");
      }
      setLicense((await refreshed.json()).data as WorkzenLicense);
      setLiveFeedback({ type: "success", message: enable ? "Live Screens enabled." : "Live Screens disabled; active sessions are being stopped." });
      onChanged();
    } catch (err) {
      setLiveFeedback({ type: "error", message: err instanceof Error ? err.message : "The change could not be saved." });
    } finally {
      setSaving(false);
    }
  }

  async function changeTracking(enable: boolean) {
    if (saving || !detail) return;
    const message = enable
      ? `Grant the Tracking screen to ${detail.companyName}? Their Owner will see Tracking in the menu.`
      : `Revoke the Tracking screen from ${detail.companyName}? Their Owner will no longer see Tracking.`;
    if (!window.confirm(message)) return;

    setSaving(true);
    setTrackingFeedback(null);
    try {
      const res = await authFetch(`/admin/organizations/${organizationId}/entitlements/WORKZEN_TRACKING`, {
        method: "PUT",
        body: JSON.stringify({ enabled: enable }),
      });
      if (!res.ok) throw new Error(await readMessage(res, "The change was not saved. Nothing was changed."));
      setTrackingFeedback({ type: "success", message: enable ? "Tracking granted." : "Tracking revoked." });
      const refreshed = await authFetch(`/admin/organizations/${organizationId}/entitlements`);
      if (refreshed.ok) setLicense((await refreshed.json()).data as WorkzenLicense);
      onChanged();
    } catch (err) {
      setTrackingFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "The change was not saved. Nothing was changed.",
      });
    } finally {
      setSaving(false);
    }
  }

  const licenseUnavailable = !loading && (license === null || detail?.workzenLicense.status === "UNAVAILABLE");
  const licenseEnabled = license?.status === "ENABLED";
  // Shown only in per-organization testing mode. In global mode every licensed Owner has Tracking, so there is nothing to set.
  const trackingControlVisible = !licenseUnavailable && !!license?.tracking && !license.tracking.globalMode;
  const trackingGranted = license?.tracking?.status === "ENABLED";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
        onClick={() => {
          if (!saving) onClose();
        }}
        aria-label="Close organization details"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="organization-detail-title"
        className="relative w-full max-w-[560px] max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id="organization-detail-title" className="truncate text-[16px] font-semibold text-[#080D69]">
              {detail?.companyName ?? "Organization"}
            </h2>
            <p className="mt-0.5 text-[11px] text-[#5F6799]">Super Admin · organization details</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!saving) onClose();
            }}
            className="rounded-md p-1 text-[#5F6799] hover:bg-gray-100"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-[13px] text-[#5F6799]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading organization…
          </div>
        ) : loadError || !detail ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <p className="text-[13px] font-medium text-[#080D69]">{loadError || "Organization not found."}</p>
            <Button variant="outline" size="sm" onClick={load}>
              Retry
            </Button>
          </div>
        ) : (
          <div className="space-y-5">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-[12px]">
              <div>
                <dt className="text-[#5F6799]">Organization ID</dt>
                <dd className="mt-0.5 break-all font-mono text-[11px] text-[#080D69]">{detail.id}</dd>
              </div>
              <div>
                <dt className="text-[#5F6799]">Status</dt>
                <dd className="mt-0.5">
                  {detail.deletionScheduledFor ? (
                    <Badge variant="danger">Scheduled for deletion</Badge>
                  ) : detail.status === "INACTIVE" ? (
                    <Badge variant="warning">Inactive</Badge>
                  ) : (
                    <Badge variant="success">Active</Badge>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-[#5F6799]">Created</dt>
                <dd className="mt-0.5 text-[#080D69]">{formatDate(detail.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-[#5F6799]">Users</dt>
                <dd className="mt-0.5 text-[#080D69]">{detail.userCount}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[#5F6799]">Owner</dt>
                <dd className="mt-0.5 text-[#080D69]">
                  {detail.owner ? (
                    <>
                      {detail.owner.firstName} {detail.owner.lastName}{" "}
                      <span className="text-[#5F6799]">· {detail.owner.email}</span>
                    </>
                  ) : (
                    <span className="text-[#5F6799]">No Owner assigned</span>
                  )}
                </dd>
              </div>
            </dl>

            <section className="rounded-xl border border-[#D9DBEA] p-4">
              <div className="mb-2 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-[13px] font-semibold text-[#080D69]">WorkZen + Attendance</h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#5F6799]">
                    Enable WorkZen integration, attendance tracking, leave management, holidays, corrections, and
                    team attendance reports.
                  </p>
                </div>
                {licenseUnavailable ? (
                  <Badge variant="info">Unavailable</Badge>
                ) : licenseEnabled ? (
                  <Badge variant="success">Enabled</Badge>
                ) : (
                  <Badge variant="info">Not included</Badge>
                )}
              </div>

              {licenseUnavailable ? (
                <p className="text-[11px] text-[#5F6799]">
                  License settings are not available on this server yet. No change can be made.
                </p>
              ) : (
                <div className="mt-3 flex items-center justify-between gap-3">
                  <p className="text-[11px] text-[#5F6799]">
                    {licenseEnabled
                      ? `Enabled on ${formatDate(license?.grantedAt)}.`
                      : license?.revokedAt
                        ? `Disabled on ${formatDate(license.revokedAt)}.`
                        : "Not included in this organization's plan."}
                  </p>
                  {licenseEnabled ? (
                    <Button variant="outline" size="sm" disabled={saving} onClick={() => changeAccess(false)}>
                      {saving ? "Saving…" : "Disable access"}
                    </Button>
                  ) : (
                    <Button size="sm" disabled={saving} onClick={() => changeAccess(true)}>
                      {saving ? "Saving…" : "Enable access"}
                    </Button>
                  )}
                </div>
              )}

              {feedback && (
                <p
                  role="status"
                  className={`mt-3 text-[11px] ${feedback.type === "success" ? "text-[#16A34A]" : "text-[#EF4444]"}`}
                >
                  {feedback.message}
                </p>
              )}
            </section>

            {trackingControlVisible && (
              <section className="rounded-xl border border-[#D9DBEA] p-4">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-[13px] font-semibold text-[#080D69]">Tracking screen</h3>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#5F6799]">
                      Per-organization testing mode. Lets this organization&apos;s Owner open Activity Tracking and Live
                      Screens. It also needs WorkZen + Attendance above.
                    </p>
                  </div>
                  {trackingGranted ? (
                    <Badge variant="success">Granted</Badge>
                  ) : (
                    <Badge variant="info">Not granted</Badge>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <p className="text-[11px] text-[#5F6799]">
                    {trackingGranted
                      ? `Granted on ${formatDate(license?.tracking?.grantedAt)}.`
                      : !licenseEnabled
                        ? "Enable WorkZen + Attendance first."
                        : license?.tracking?.revokedAt
                          ? `Revoked on ${formatDate(license.tracking.revokedAt)}.`
                          : "Not granted to this organization."}
                  </p>
                  {trackingGranted ? (
                    <Button variant="outline" size="sm" disabled={saving} onClick={() => changeTracking(false)}>
                      {saving ? "Saving…" : "Revoke Tracking"}
                    </Button>
                  ) : (
                    <Button size="sm" disabled={saving || !licenseEnabled} onClick={() => changeTracking(true)}>
                      {saving ? "Saving…" : "Grant Tracking"}
                    </Button>
                  )}
                </div>

                {trackingFeedback && (
                  <p
                    role="status"
                    className={`mt-3 text-[11px] ${trackingFeedback.type === "success" ? "text-[#16A34A]" : "text-[#EF4444]"}`}
                  >
                    {trackingFeedback.message}
                  </p>
                )}
              </section>
            )}

            <section className="rounded-xl border border-[#D9DBEA] p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-[13px] font-semibold text-[#080D69]">Live Screens</h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#5F6799]">
                    Control live viewing for this organization. WorkZen and Tracking access are managed separately.
                  </p>
                </div>
                <Badge variant={license?.liveScreens?.status === "ENABLED" ? "success" : "info"}>
                  {!license?.liveScreens ? "Unavailable" : license.liveScreens.status === "ENABLED" ? "Enabled" : "Disabled"}
                </Badge>
              </div>
              {license?.liveScreens && (
                <div className="mt-3 flex items-center justify-between gap-3">
                  <p className="text-[11px] text-[#5F6799]">
                    {license.liveScreens.status === "ENABLED" ? `Enabled on ${formatDate(license.liveScreens.grantedAt)}.` : "Live viewing is disabled."}
                  </p>
                  <Button variant={license.liveScreens.status === "ENABLED" ? "outline" : "primary"} size="sm" disabled={saving} onClick={() => changeLiveScreens(license.liveScreens?.status !== "ENABLED")}>
                    {saving ? "Saving…" : license.liveScreens.status === "ENABLED" ? "Disable Live Screens" : "Enable Live Screens"}
                  </Button>
                </div>
              )}
              {liveFeedback && <output className={`mt-3 block text-[11px] ${liveFeedback.type === "success" ? "text-[#16A34A]" : "text-[#EF4444]"}`}>{liveFeedback.message}</output>}
            </section>

            <p className="text-[11px] text-[#5F6799]">
              Activate, deactivate, export and deletion remain available from the Organizations table.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
