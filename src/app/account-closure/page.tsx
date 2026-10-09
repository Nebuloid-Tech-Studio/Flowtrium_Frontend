"use client";

import { AlertTriangle, Download, Loader2, LogOut, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import AuthLayout from "@/components/AuthLayout";
import Input from "@/components/Input";
import { BASE_URL } from "@/lib/utils";

interface ClosureStatus {
  scope: "organization" | "user";
  name: string;
  email: string;
  organizationName: string | null;
  deletionScheduledFor: string;
}

const TOKEN_KEY = "closureToken";

function readToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function clearToken(): void {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage may be unavailable; the token also expires on its own.
  }
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

async function readMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    return body.message || fallback;
  } catch {
    return fallback;
  }
}

export default function AccountClosurePage() {
  const router = useRouter();
  const [status, setStatus] = useState<ClosureStatus | null>(null);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deletedMessage, setDeletedMessage] = useState("");

  const leave = useCallback(() => {
    clearToken();
    router.replace("/auth");
  }, [router]);

  const closureFetch = useCallback(
    async (endpoint: string, init: RequestInit = {}) => {
      const res = await fetch(`${BASE_URL}${endpoint}`, {
        ...init,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${readToken() ?? ""}`,
        },
      });
      // The limited session expired, or the deletion was cancelled: sign in again.
      if (res.status === 401) {
        leave();
        throw new Error("Your session has ended. Please sign in again.");
      }
      return res;
    },
    [leave],
  );

  useEffect(() => {
    if (!readToken()) {
      router.replace("/auth");
      return;
    }
    closureFetch("/closure/status")
      .then(async (res) => {
        if (!res.ok) throw new Error(await readMessage(res, "Unable to load your account"));
        const body = await res.json();
        setStatus(body.data);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Unable to load your account"));
  }, [closureFetch, router]);

  async function download() {
    setError("");
    setDownloading(true);
    try {
      const res = await closureFetch("/closure/export");
      if (!res.ok) throw new Error(await readMessage(res, "The download failed"));
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "flowtrium-export.zip";
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The download failed");
    } finally {
      setDownloading(false);
    }
  }

  async function deleteNow(e: React.FormEvent) {
    e.preventDefault();
    if (!status || confirmText.trim() !== expectedConfirm) return;
    if (!confirm("This permanently deletes everything and cannot be undone. Continue?")) return;

    setError("");
    setDeleting(true);
    try {
      const res = await closureFetch("/closure/delete", {
        method: "POST",
        body: JSON.stringify({ confirm: confirmText.trim() }),
      });
      if (!res.ok) throw new Error(await readMessage(res, "Deletion failed"));
      const body = await res.json();
      clearToken();
      setDeletedMessage(body.message || "Deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Deletion failed");
    } finally {
      setDeleting(false);
    }
  }

  const isOrganization = status?.scope === "organization";
  const expectedConfirm = status ? (isOrganization ? (status.organizationName ?? "") : status.email) : "";

  if (deletedMessage) {
    return (
      <AuthLayout>
        <div className="flex w-full max-w-sm flex-col gap-4">
          <h1 className="text-2xl font-semibold text-white">Deleted</h1>
          <p className="text-sm text-zinc-400">{deletedMessage}</p>
          <button
            type="button"
            onClick={() => router.replace("/auth")}
            className="flex h-12 w-full items-center justify-center rounded-xl border border-zinc-700 text-sm font-medium text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white"
          >
            Back to sign in
          </button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="flex w-full max-w-sm flex-col gap-6">
        {!status ? (
          error ? (
            <p className="text-sm text-red-400">{error}</p>
          ) : (
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-zinc-400" />
          )
        ) : (
          <>
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-amber-400">
                <AlertTriangle className="h-5 w-5" />
                <span className="text-sm font-medium">Scheduled for deletion</span>
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-white">
                {isOrganization ? status.organizationName : "Your account"}
              </h1>
              <p className="text-sm text-zinc-400">
                {isOrganization
                  ? "This organization and all of its projects, tasks, users and files"
                  : "Your account"}{" "}
                will be permanently deleted on{" "}
                <span className="font-medium text-white">{formatDate(status.deletionScheduledFor)}</span>. Download a
                copy before then. To keep {isOrganization ? "the organization" : "your account"}, contact support.
              </p>
            </div>

            <button
              type="button"
              onClick={download}
              disabled={downloading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              {downloading ? "Preparing download..." : "Download my data"}
            </button>

            <form onSubmit={deleteNow} className="flex flex-col gap-3 rounded-xl border border-red-500/30 bg-red-500/5 p-4">
              <p className="text-sm font-medium text-red-300">Delete permanently now</p>
              <p className="text-xs text-zinc-400">
                Skip the waiting period and delete everything immediately. This cannot be undone.
              </p>
              <Input
                label={`Type ${isOrganization ? "the organization name" : "your email"} to confirm`}
                placeholder={expectedConfirm}
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
              />
              <button
                type="submit"
                disabled={deleting || confirmText.trim() !== expectedConfirm}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-red-600 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
              >
                <Trash2 className="h-4 w-4" />
                {deleting ? "Deleting..." : "Delete permanently"}
              </button>
            </form>

            {error && <p className="text-sm text-red-400">{error}</p>}

            <button
              type="button"
              onClick={leave}
              className="flex items-center justify-center gap-2 text-sm text-zinc-500 transition-colors hover:text-zinc-300"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
