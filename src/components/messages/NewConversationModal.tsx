"use client";

import { Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import {
  useColleagues,
  useCreateSpace,
  useOpenDirectMessage,
} from "@/hooks/use-google-chat-conversations";
import type { Conversation } from "@/services/google-chat-conversations.service";

export default function NewConversationModal({
  mode,
  onClose,
  onOpened,
}: {
  mode: "direct" | "space" | null;
  onClose: () => void;
  onOpened: (conversation: Conversation) => void;
}) {
  const open = mode !== null;
  const { data: colleagues = [], isLoading } = useColleagues(open);
  const openDirect = useOpenDirectMessage();
  const createSpace = useCreateSpace();
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const busy = openDirect.isPending || createSpace.isPending;

  // Start clean each time the dialog opens.
  useEffect(() => {
    if (!open) return;
    setName("");
    setSelected([]);
    setError(null);
    setSearch("");
  }, [open]);

  if (!open) return null;

  const term = search.trim().toLowerCase();
  const people = term
    ? colleagues.filter((p) => p.name.toLowerCase().includes(term))
    : colleagues;

  function fail(err: unknown) {
    const e = err as { message?: string; errors?: string[] };
    setError(e?.errors?.[0] || e?.message || "Something went wrong.");
  }

  async function startDirect(userId: number) {
    setError(null);
    try {
      onOpened(await openDirect.mutateAsync(userId));
    } catch (err) {
      fail(err);
    }
  }

  async function submitSpace() {
    if (!name.trim()) {
      setError("Give the space a name.");
      return;
    }
    setError(null);
    try {
      onOpened(
        await createSpace.mutateAsync({ name: name.trim(), memberIds: selected }),
      );
    } catch (err) {
      fail(err);
    }
  }

  function toggle(id: number) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <button
        type="button"
        className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
        onClick={() => !busy && onClose()}
        aria-label="Close modal"
      />
      <div className="relative flex max-h-[80vh] w-[440px] flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between px-6 pt-6">
          <h3 className="text-lg font-bold text-[#111827]">
            {mode === "direct" ? "New chat" : "Create a space"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#6B7280] hover:bg-gray-50 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {mode === "space" && (
            <div className="mb-4">
              <label
                htmlFor="space-name"
                className="mb-1 block text-[13px] font-medium text-[#374151]"
              >
                Space name
              </label>
              <input
                id="space-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={128}
                placeholder="e.g. Marketing Team"
                className="h-10 w-full rounded-lg border border-[#D9DBEA] px-3 text-[14px] outline-none focus:border-[#5665F8]"
              />
            </div>
          )}

          <p className="mb-2 text-[13px] font-medium text-[#374151]">
            {mode === "direct" ? "Choose a person" : "Add members"}
          </p>
          {colleagues.length > 6 && (
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search people"
              aria-label="Search people"
              className="mb-2 h-9 w-full rounded-lg border border-[#D9DBEA] px-3 text-[13px] outline-none focus:border-[#5665F8]"
            />
          )}
          {isLoading ? (
            <Loader2 className="mx-auto my-6 h-5 w-5 animate-spin text-[#5665F8]" />
          ) : colleagues.length === 0 ? (
            <p className="py-6 text-center text-[13px] text-[#6B7280]">
              No one else is in your organization yet.
            </p>
          ) : (
            <div className="space-y-1">
              {people.map((person) =>
                mode === "direct" ? (
                  <button
                    key={person.id}
                    type="button"
                    disabled={busy}
                    onClick={() => startDirect(person.id)}
                    className="flex w-full items-center rounded-lg px-3 py-2 text-left text-[13px] text-[#111827] hover:bg-gray-50 disabled:opacity-50"
                  >
                    {person.name}
                  </button>
                ) : (
                  <label
                    key={person.id}
                    className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-[13px] text-[#111827] hover:bg-gray-50"
                  >
                    <input
                      type="checkbox"
                      checked={selected.includes(person.id)}
                      onChange={() => toggle(person.id)}
                    />
                    {person.name}
                  </label>
                ),
              )}
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] font-medium text-[#DC2626]">
              {error}
            </div>
          )}
        </div>

        {mode === "space" && (
          <div className="flex justify-end gap-3 px-6 pb-6">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="inline-flex h-[38px] items-center rounded-lg border border-[#D8DCE8] bg-white px-5 text-[13px] font-medium text-[#5F6799] hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={submitSpace}
              disabled={busy}
              className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-[#030526] px-5 text-[13px] font-medium text-white hover:bg-[#0a0f3a] disabled:opacity-50"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Create
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
