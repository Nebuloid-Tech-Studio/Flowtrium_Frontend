"use client";

import { AlertTriangle, Check, Clock, Loader2, ShieldCheck, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Button from "@/components/ui/Button";
import { useWorkzenUpgradeRequest } from "@/hooks/use-workzen-upgrade-request";
import { WORKZEN_UPGRADE_REQUESTS_ENABLED } from "@/lib/workzen-entitlement";

// UNTESTED. The "Upgrade Plan" dialog, opened from the sidebar and from the locked-page screen.
//
// It never pretends a request was sent. Submission goes through useWorkzenUpgradeRequest, which only reports success
// after the server answers. While WORKZEN_UPGRADE_REQUESTS_ENABLED is off (the upgrade-request backend and table are
// not active), this dialog makes NO request: it says requests are temporarily unavailable and the button stays disabled.

const FEATURES = [
  "Attendance tracking",
  "Work sessions",
  "Leave management",
  "Holidays",
  "Corrections",
  "Team reports",
];

interface RequestWorkZenAccessModalProps {
  onClose: () => void;
  /** Only the organization Owner may submit. Other members see the dialog without a form. */
  canRequest: boolean;
}

export default function RequestWorkZenAccessModal({ onClose, canRequest }: RequestWorkZenAccessModalProps) {
  // Loads the request state when the dialog opens, and only when upgrade requests are switched on.
  const { query, submit } = useWorkzenUpgradeRequest(WORKZEN_UPGRADE_REQUESTS_ENABLED);
  const [message, setMessage] = useState("");
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !submit.isPending) onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose, submit.isPending]);

  const view = query.data;
  const sending = submit.isPending;
  const loading = WORKZEN_UPGRADE_REQUESTS_ENABLED && query.isLoading;
  const pending = !!view && !view.enabled && view.requestStatus === "PENDING";
  // A new request is allowed only for the Owner, when requests are switched on, the state was read from the server,
  // WorkZen is not already enabled, and no request is already waiting.
  const canSubmitNow =
    WORKZEN_UPGRADE_REQUESTS_ENABLED && canRequest && view !== undefined && !view.enabled && !pending;

  function send() {
    if (sending || !canSubmitNow) return;
    submit.mutate(message);
  }

  const buttonLabel = sending ? "Sending…" : pending ? "Request pending" : "Request Upgrade";

  const dialog = (
    <div className="fixed inset-0 z-[70] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button
        type="button"
        className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
        onClick={() => {
          if (!sending) onClose();
        }}
        aria-label="Close upgrade dialog"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="upgrade-plan-title"
        aria-describedby="upgrade-plan-description"
        className="relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-xl sm:max-w-[520px] sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#EEF0F8] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F5F7FF] text-[#080D69]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 id="upgrade-plan-title" className="text-[16px] font-semibold leading-tight text-[#080D69]">
                Upgrade Plan
              </h2>
              <p className="text-[12px] text-[#5F6799]">Add WorkZen + Attendance to your organization</p>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            disabled={sending}
            className="rounded-md p-1 text-[#5F6799] hover:bg-gray-100 disabled:opacity-50"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          id="upgrade-plan-description"
          className="flex-1 space-y-4 overflow-y-auto px-5 py-4 text-[13px] leading-relaxed text-[#374151] sm:px-6"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[#D9DBEA] p-3.5">
              <p className="text-[11px] font-medium uppercase tracking-wide text-[#5F6799]">Current plan</p>
              <p className="mt-1 text-[14px] font-semibold text-[#080D69]">Flowtrium Core</p>
              <p className="mt-0.5 text-[12px] text-[#5F6799]">Projects, tasks, calendar, messages and reports.</p>
            </div>
            <div className="rounded-xl border border-[#C7CCF2] bg-[#F5F7FF] p-3.5">
              <p className="text-[11px] font-medium uppercase tracking-wide text-[#5F6799]">Available add-on</p>
              <p className="mt-1 text-[14px] font-semibold text-[#080D69]">WorkZen + Attendance</p>
              <p className="mt-0.5 text-[12px] text-[#5F6799]">Work &amp; Time tools for your whole team.</p>
            </div>
          </div>

          <div>
            <p className="mb-2 text-[12px] font-semibold text-[#080D69]">What&apos;s included</p>
            <ul className="grid gap-x-4 gap-y-1.5 sm:grid-cols-2">
              {FEATURES.map((feature) => (
                <li key={feature} className="flex items-center gap-2 text-[13px]">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-start gap-2.5 rounded-lg bg-[#F5F7FF] p-3 text-[12px] text-[#080D69]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              <span className="font-semibold">Requires Super Admin approval.</span> A Flowtrium Super Admin reviews each
              request. Access is switched on for your organization only after it is approved.
            </p>
          </div>

          {!WORKZEN_UPGRADE_REQUESTS_ENABLED && (
            <div role="status" className="flex items-start gap-2.5 rounded-lg bg-[#FFFBEB] p-3 text-[12px] text-[#92400E]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                <span className="font-semibold">Upgrade requests are temporarily unavailable.</span> We are still
                setting up the approval process, so nothing can be sent yet. Please check back soon.
              </p>
            </div>
          )}

          {loading && (
            <p role="status" className="flex items-center gap-2 text-[12px] text-[#5F6799]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Checking your request…
            </p>
          )}

          {WORKZEN_UPGRADE_REQUESTS_ENABLED && query.isError && (
            <div role="alert" className="rounded-lg bg-[#FEF2F2] p-3 text-[12px] text-[#B91C1C]">
              <p>{query.error instanceof Error ? query.error.message : "Could not load your request status."}</p>
              <Button variant="outline" size="sm" className="mt-2" onClick={() => query.refetch()}>
                Try again
              </Button>
            </div>
          )}

          {view?.enabled && (
            <p className="rounded-lg bg-[#F0FDF4] p-3 text-[12px] text-[#166534]">
              WorkZen is already enabled for your organization.
            </p>
          )}

          {pending && (
            <p role="status" className="flex items-start gap-2 rounded-lg bg-[#F5F7FF] p-3 text-[12px] text-[#080D69]">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Your request is waiting for review. You will see the result here.
            </p>
          )}

          {view && !view.enabled && view.requestStatus === "REJECTED" && (
            <p className="rounded-lg bg-[#FEF2F2] p-3 text-[12px] text-[#7F1D1D]">
              The last request was declined.
              {view.reviewNote ? ` Reason: ${view.reviewNote}` : ""} You can send a new request below.
            </p>
          )}

          {submit.isSuccess && view?.requestStatus === "PENDING" && (
            <p role="status" className="text-[12px] font-medium text-[#16A34A]">
              Request sent. It is waiting for review.
            </p>
          )}

          {!canRequest && (
            <p className="rounded-lg bg-[#F5F7FF] p-3 text-[12px] text-[#080D69]">
              Only your organization&apos;s Owner can request an upgrade. Ask your Owner to make the request.
            </p>
          )}

          {canSubmitNow && (
            <div className="space-y-2">
              <label htmlFor="workzen-request-message" className="block text-[11px] font-medium text-[#5F6799]">
                Message for Flowtrium (optional)
              </label>
              <textarea
                id="workzen-request-message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={1000}
                rows={3}
                disabled={sending}
                className="w-full resize-y rounded-md border border-[#D9DBEA] p-2.5 text-[12px] text-[#080D69] outline-none focus:border-[#080D69] disabled:opacity-60"
              />
            </div>
          )}

          {submit.isError && (
            <p role="alert" className="text-[12px] text-[#EF4444]">
              {submit.error instanceof Error ? submit.error.message : "The request was not submitted. Nothing was changed."}
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-[#EEF0F8] px-5 py-3 sm:flex-row sm:justify-end sm:px-6">
          <Button variant="outline" size="sm" onClick={onClose} disabled={sending}>
            Close
          </Button>
          {canRequest && (
            <Button
              size="sm"
              disabled={!canSubmitNow || sending}
              onClick={send}
              className="gap-2"
              title={!WORKZEN_UPGRADE_REQUESTS_ENABLED ? "Upgrade requests are temporarily unavailable" : undefined}
            >
              {sending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {buttonLabel}
            </Button>
          )}
        </div>
      </div>
    </div>
  );

  // Drawn on the page body so the sidebar's own layout can never clip or reposition it. This component only mounts
  // after a click, so `document` always exists here.
  return createPortal(dialog, document.body);
}
