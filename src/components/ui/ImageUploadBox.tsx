"use client";

import { useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { authFetch } from "@/lib/utils";
import ProfileImage from "./ProfileImage";

/**
 * A picture with "Change" and "Remove" buttons: a profile picture (round) or a logo (square).
 * It uploads to `endpoint` (POST, field "file") and removes with DELETE on the same address.
 * PNG, JPG or WebP up to 2MB; the server checks the file itself as well.
 */
export default function ImageUploadBox({
  imageUrl,
  endpoint,
  shape,
  placeholder,
  changeLabel,
  onChanged,
}: {
  imageUrl: string | null | undefined;
  endpoint: string;
  shape: "circle" | "square";
  placeholder: React.ReactNode;
  changeLabel: string;
  /** Called with the new address (or null when removed). */
  onChanged: (url: string | null) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const round = shape === "circle" ? "rounded-full" : "rounded-xl";

  async function send(method: "POST" | "DELETE", file?: File) {
    setError(null);
    if (file) {
      if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
        setError("Choose a PNG, JPG or WebP image.");
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        setError("The image must be 2MB or smaller.");
        return;
      }
    }
    setBusy(true);
    try {
      let body: FormData | undefined;
      if (file) {
        body = new FormData();
        body.append("file", file);
      }
      const res = await authFetch(endpoint, { method, body });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.message || "The image could not be saved.");
      const data = (json?.data ?? {}) as Record<string, string | null>;
      onChanged(data.avatar ?? data.logoUrl ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The image could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex w-[120px] shrink-0 flex-col items-center">
      <div
        className={`flex h-20 w-20 items-center justify-center overflow-hidden border border-[#E5E7EB] bg-[#F8FAFC] ${round}`}
      >
        {busy ? (
          <Loader2 className="h-5 w-5 animate-spin text-[#94A3B8]" />
        ) : imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <ProfileImage src={imageUrl} alt="" className="h-full w-full object-cover" fallback={placeholder} />
        ) : (
          placeholder
        )}
      </div>
      <button
        type="button"
        disabled={busy}
        onClick={() => input.current?.click()}
        className="mt-3 inline-flex h-8 w-[120px] items-center justify-center rounded-lg border border-[#D9DBEA] bg-white text-[12px] font-medium text-[#374151] transition-colors hover:bg-gray-50 disabled:opacity-50"
      >
        {changeLabel}
      </button>
      {imageUrl && (
        <button
          type="button"
          disabled={busy}
          onClick={() => send("DELETE")}
          className="mt-1 text-[11px] font-medium text-[#DC2626] hover:underline disabled:opacity-50"
        >
          Remove
        </button>
      )}
      <p className="mt-1.5 text-center text-[11px] text-[#9CA3AF]">PNG, JPG or WebP. Max 2MB.</p>
      {error && <p className="mt-1 text-center text-[11px] text-[#DC2626]">{error}</p>}
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void send("POST", file);
        }}
      />
    </div>
  );
}
