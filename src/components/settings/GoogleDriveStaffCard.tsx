"use client";

import { AlertCircle, CheckCircle2, HardDrive, Loader2 } from "lucide-react";
import { useGoogleDriveStatus } from "@/hooks/use-google-drive";

/**
 * What everyone except the Owner sees for Google Drive: the status only. The Owner connects the
 * company's Drive once, and every file goes there, so there's nothing for anyone else to set up.
 */
export default function GoogleDriveStaffCard() {
  const { data, isLoading, error } = useGoogleDriveStatus();
  const status = data?.data;

  let icon = <Loader2 className="h-4 w-4 animate-spin text-[#6B7280]" />;
  let headline = "Checking connection...";
  let detail = "";

  if (!isLoading) {
    if (error) {
      icon = <AlertCircle className="h-4 w-4 text-[#EF4444]" />;
      headline = "Couldn't check the connection";
      detail = "Try again later.";
    } else if (status?.connected) {
      icon = <CheckCircle2 className="h-4 w-4 text-[#10B981]" />;
      headline = "Files are stored in the company's Google Drive";
      detail = "Everything uploaded to a task goes there. Your Owner manages this connection.";
    } else if (status?.status === "ERROR") {
      icon = <AlertCircle className="h-4 w-4 text-[#EF4444]" />;
      headline = "Google Drive needs attention";
      detail = "Your Owner needs to reconnect it. Uploads won't be saved until then.";
    } else {
      icon = <AlertCircle className="h-4 w-4 text-[#F59E0B]" />;
      headline = "Google Drive isn't connected yet";
      detail = "Ask your Owner to connect it. Until then, files are kept by Flowtrium.";
    }
  }

  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white">
      <div className="flex items-center gap-3 border-b border-[#E5E7EB] px-6 py-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF2FF]">
          <HardDrive className="h-5 w-5 text-[#4F46E5]" />
        </div>
        <div>
          <h3 className="text-[15px] font-semibold text-[#111827]">Google Drive</h3>
          <p className="text-[13px] text-[#6B7280]">Where the company's files are stored.</p>
        </div>
      </div>
      <div className="flex items-start gap-3 px-6 py-5">
        <span className="mt-0.5">{icon}</span>
        <div>
          <p className="text-[13px] font-medium text-[#111827]">{headline}</p>
          {detail && <p className="mt-1 text-[13px] text-[#6B7280]">{detail}</p>}
        </div>
      </div>
    </div>
  );
}
