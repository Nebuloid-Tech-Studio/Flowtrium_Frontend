"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import { createTicket } from "@/services/support-ticket.service";
import { CATEGORY_LABELS, type SupportCategory } from "@/types/support-ticket";

// UNTESTED and NOT MOUNTED (Step 9). The success message appears only after the server confirms the ticket.
// Attachments are not offered: the upload storage is not safe to reuse for them yet (see GUIDE licensing-step9.md).

const CATEGORIES = Object.keys(CATEGORY_LABELS) as SupportCategory[];

export default function CreateSupportTicketModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  /** Called only after the server has confirmed the ticket. */
  onCreated?: () => void;
}) {
  const queryClient = useQueryClient();
  const [category, setCategory] = useState<SupportCategory>("TECHNICAL_ISSUE");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [clientError, setClientError] = useState<string | null>(null);

  const submit = useMutation({
    mutationFn: () => createTicket({ category, subject: subject.trim(), description: description.trim() }),
    onSuccess: () => {
      // Only after the server has confirmed the ticket: refresh the list, then close.
      queryClient.invalidateQueries({ queryKey: ["support-tickets", "mine"] });
      onCreated?.();
      onClose();
    },
  });

  const busy = submit.isPending;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose, busy]);

  function send() {
    if (submit.isPending) return;
    const trimmedSubject = subject.trim();
    const trimmedDescription = description.trim();
    if (trimmedSubject.length < 3 || trimmedSubject.length > 150) {
      setClientError("The subject must be between 3 and 150 characters.");
      return;
    }
    if (trimmedDescription.length < 10 || trimmedDescription.length > 5000) {
      setClientError("The description must be between 10 and 5000 characters.");
      return;
    }
    setClientError(null);
    submit.mutate();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
        onClick={() => {
          if (!submit.isPending) onClose();
        }}
        aria-label="Close new ticket form"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-support-ticket-title"
        className="relative w-full max-w-[520px] max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 id="create-support-ticket-title" className="text-[16px] font-semibold text-[#080D69]">
            Create a support ticket
          </h2>
          <button
            type="button"
            onClick={() => {
              if (!submit.isPending) onClose();
            }}
            className="rounded-md p-1 text-[#5F6799] hover:bg-gray-100"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="support-category" className="block text-[11px] font-medium text-[#5F6799]">
              Category
            </label>
            <select
              id="support-category"
              value={category}
              onChange={(event) => setCategory(event.target.value as SupportCategory)}
              disabled={submit.isPending}
              className="mt-1 h-9 w-full rounded-md border border-[#D9DBEA] bg-white px-2.5 text-[13px] text-[#080D69]"
            >
              {CATEGORIES.map((value) => (
                <option key={value} value={value}>
                  {CATEGORY_LABELS[value]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="support-subject" className="block text-[11px] font-medium text-[#5F6799]">
              Subject
            </label>
            <input
              id="support-subject"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              maxLength={150}
              disabled={submit.isPending}
              className="mt-1 h-9 w-full rounded-md border border-[#D9DBEA] px-2.5 text-[13px] text-[#080D69]"
            />
          </div>

          <div>
            <label htmlFor="support-description" className="block text-[11px] font-medium text-[#5F6799]">
              Describe the problem
            </label>
            <textarea
              id="support-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={5000}
              rows={5}
              disabled={submit.isPending}
              className="mt-1 w-full resize-y rounded-md border border-[#D9DBEA] p-2.5 text-[13px] text-[#080D69]"
            />
          </div>

          <p className="text-[11px] text-[#6B7280]">Screenshots and attachments are not available yet.</p>

          {(clientError || submit.isError) && (
            <p role="alert" className="text-[12px] text-[#EF4444]">
              {clientError ?? (submit.error instanceof Error ? submit.error.message : "The ticket was not submitted.")}
            </p>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" size="sm" disabled={submit.isPending} onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" disabled={submit.isPending} onClick={send} className="gap-2">
            {submit.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {submit.isPending ? "Submitting…" : "Submit ticket"}
          </Button>
        </div>
      </div>
    </div>
  );
}
