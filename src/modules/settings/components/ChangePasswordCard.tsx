"use client";

import { Check, Loader2 } from "lucide-react";
import { useState } from "react";
import { authFetch } from "@/lib/utils";

const INPUT =
  "h-10 w-full rounded-lg border border-[#D9DBEA] px-3 text-[14px] outline-none focus:border-[#5665F8]";
const LABEL = "mb-1 block text-[13px] font-medium text-[#374151]";

export default function ChangePasswordCard() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setDone(false);
    if (!current || !next) {
      setError("Enter your current and new password.");
      return;
    }
    if (next !== confirm) {
      setError("The two new passwords don't match.");
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const res = await authFetch("/auth/change-password", {
        method: "POST",
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      const body = await res.json();
      if (!res.ok) {
        throw new Error(body?.errors?.[0] || body?.message || "Failed to change password.");
      }
      // The server issued new tokens; the old ones stop working on every other device.
      localStorage.setItem("accessToken", body.data.accessToken);
      localStorage.setItem("refreshToken", body.data.refreshToken);
      setCurrent("");
      setNext("");
      setConfirm("");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to change password.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-[#E5E7EB] bg-white p-6"
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-[16px] font-semibold text-[#111827]">
            Change Password
          </h3>
          <p className="text-[12px] text-[#6B7280]">
            At least 8 characters, with an uppercase letter, a lowercase letter
            and a number. Other devices will be signed out.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#030526] px-4 text-[13px] font-medium text-white hover:bg-[#0a0f3a] disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Check className="h-4 w-4" />
          )}
          {done ? "Changed" : "Change Password"}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label htmlFor="password-current" className={LABEL}>
            Current password
          </label>
          <input
            id="password-current"
            type="password"
            autoComplete="current-password"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            className={INPUT}
          />
        </div>
        <div>
          <label htmlFor="password-new" className={LABEL}>
            New password
          </label>
          <input
            id="password-new"
            type="password"
            autoComplete="new-password"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            className={INPUT}
          />
        </div>
        <div>
          <label htmlFor="password-confirm" className={LABEL}>
            Confirm new password
          </label>
          <input
            id="password-confirm"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className={INPUT}
          />
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] font-medium text-[#DC2626]">
          {error}
        </div>
      )}
    </form>
  );
}
