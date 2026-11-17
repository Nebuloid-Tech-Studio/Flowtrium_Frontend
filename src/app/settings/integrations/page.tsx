"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import GoogleCalendarCard from "@/components/settings/GoogleCalendarCard";
import GoogleDriveCard from "@/components/settings/GoogleDriveCard";
import GoogleDriveStaffCard from "@/components/settings/GoogleDriveStaffCard";
import AttendanceDevicesCard from "@/components/settings/AttendanceDevicesCard";
import { usePermissions } from "@/hooks/use-permissions";
import { useCurrentUser } from "@/hooks/use-current-user";
import PageHeader from "@/components/navigation/PageHeader";
import { useConnectGoogleCalendar } from "@/hooks/use-google-calendar";
import { useConnectGoogleDrive } from "@/hooks/use-google-drive";
import { decodeAccessToken } from "@/lib/utils";

function IntegrationsContent() {
  const permissions = usePermissions();
  const { roleLabel } = useCurrentUser();
  const attendanceRole = roleLabel.toUpperCase();
  const searchParams = useSearchParams();
  const router = useRouter();
  const connect = useConnectGoogleDrive();
  const connectCalendar = useConnectGoogleCalendar();
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Read after mount: the token is in localStorage, which the server render can't see.
  const [role, setRole] = useState<string | null>(null);
  useEffect(() => {
    setRole(decodeAccessToken()?.role ?? null);
  }, []);

  const googleDriveParam = searchParams.get("googleDrive");
  const googleCalendarParam = searchParams.get("googleCalendar");

  const cleanParam = useCallback(
    (key: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete(key);
      const qs = params.toString();
      router.replace(`/settings/integrations${qs ? `?${qs}` : ""}`, {
        scroll: false,
      });
    },
    [searchParams, router],
  );

  useEffect(() => {
    if (googleDriveParam === "connected") {
      setToast({
        type: "success",
        message: "Google Drive connected successfully.",
      });
      cleanParam("googleDrive");
    } else if (googleDriveParam === "error") {
      setToast({
        type: "error",
        message: "Google Drive connection failed. Please try again.",
      });
      cleanParam("googleDrive");
    } else if (googleDriveParam === "missing_permissions") {
      setToast({
        type: "error",
        message:
          "Google Drive was not connected because its permission was not allowed. Connect again and tick every box on Google's permission screen.",
      });
      cleanParam("googleDrive");
    }
  }, [googleDriveParam, cleanParam]);

  useEffect(() => {
    if (googleCalendarParam === "connected") {
      setToast({
        type: "success",
        message: "Google Calendar connected successfully.",
      });
      cleanParam("googleCalendar");
    } else if (googleCalendarParam === "error") {
      setToast({
        type: "error",
        message: "Google Calendar connection failed. Please try again.",
      });
      cleanParam("googleCalendar");
    } else if (googleCalendarParam === "missing_permissions") {
      setToast({
        type: "error",
        message:
          "Google Calendar was not connected because its permission was not allowed. Connect again and tick every box on Google's permission screen.",
      });
      cleanParam("googleCalendar");
    }
  }, [googleCalendarParam, cleanParam]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleConnect = useCallback(async () => {
    try {
      const result = await connect.mutateAsync();
      const url = result.data?.authorizationUrl;
      if (url) {
        window.location.href = url;
      }
    } catch {
      setToast({
        type: "error",
        message: "Could not initiate Google Drive connection.",
      });
    }
  }, [connect]);

  const handleConnectCalendar = useCallback(async () => {
    try {
      const result = await connectCalendar.mutateAsync();
      const url = result.data?.authorizationUrl;
      if (url) {
        window.location.href = url;
      }
    } catch {
      setToast({
        type: "error",
        message: "Could not initiate Google Calendar connection.",
      });
    }
  }, [connectCalendar]);

  return (
    <div className="space-y-[16px]">
      <PageHeader
        breadcrumbs={[{ label: "Settings", href: "/settings" }]}
        title="Integrations"
        subtitle="Connect third-party services to enhance your workspace."
      />

      {role === "OWNER" ? (
        <GoogleDriveCard onReconnect={handleConnect} />
      ) : role ? (
        <GoogleDriveStaffCard />
      ) : null}

      <GoogleCalendarCard onReconnect={handleConnectCalendar} />
      {["OWNER", "MANAGER"].includes(attendanceRole) && permissions?.includes("MANAGE_DEVICES") && (
        <AttendanceDevicesCard canRevoke={attendanceRole === "OWNER"} />
      )}

      {toast && (
        <div className="fixed right-5 top-5 z-[60] flex items-center gap-2 rounded-lg bg-[#030526] px-4 py-3 text-[13px] font-medium text-white shadow-lg animate-in slide-in-from-top-2 duration-150">
          {toast.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-green-400" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-400" />
          )}
          {toast.message}
        </div>
      )}
    </div>
  );
}

function IntegrationsFallback() {
  return (
    <div className="space-y-[16px]">
      <PageHeader
        breadcrumbs={[{ label: "Settings", href: "/settings" }]}
        title="Integrations"
        subtitle="Connect third-party services to enhance your workspace."
      />
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6">
        <div className="flex items-center gap-3">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#4F46E5] border-t-transparent" />
          <span className="text-[13px] text-[#6B7280]">Loading...</span>
        </div>
      </div>
    </div>
  );
}

export default function IntegrationsPage() {
  return (
    <Suspense fallback={<IntegrationsFallback />}>
      <IntegrationsContent />
    </Suspense>
  );
}
