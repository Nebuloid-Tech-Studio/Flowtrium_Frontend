"use client";

import { LogOut } from "lucide-react";
import { useCallback, useState } from "react";
import { signout } from "@/lib/api";
import { useAppDispatch } from "@/lib/store/hooks";
import { logout } from "@/lib/store/slices/auth.slice";
import LogoutConfirmationDialog from "./LogoutConfirmationDialog";

export default function AccountSessionCard() {
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleCancel = useCallback(() => {
    if (!isLoggingOut) {
      setOpen(false);
    }
  }, [isLoggingOut]);

  async function handleConfirm() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      await Promise.race([
        signout(),
        new Promise((resolve) => setTimeout(resolve, 5000)),
      ]);
    } catch {
      // Token may already be invalid/expired; local session cleanup still proceeds.
    }

    dispatch(logout());
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    window.location.replace("/");
  }

  return (
    <>
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[16px] font-semibold text-[#111827]">
              Account
            </h2>
            <p className="mt-1 text-[13px] text-[#6B7280]">
              Manage your current Flowtrium session.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#EF4444] bg-white px-4 text-[13px] font-medium text-[#EF4444] transition-colors hover:bg-[#EF44441A] focus:outline-none focus:ring-2 focus:ring-[#EF4444] focus:ring-offset-1"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      </div>
      <LogoutConfirmationDialog
        open={open}
        isLoading={isLoggingOut}
        onCancel={handleCancel}
        onConfirm={handleConfirm}
      />
    </>
  );
}
