"use client";

import { Loader2 } from "lucide-react";
import { useBlobPreview } from "@/hooks/use-blob-preview";

/** Shows a PDF (or other browser-viewable file) that is served behind sign-in. */
export default function BlobFrame({
  src,
  title,
  errorText = "This file could not be loaded.",
}: {
  src: string | null | undefined;
  title: string;
  errorText?: string;
}) {
  const { blobUrl, loading, error } = useBlobPreview(src);

  if (error) {
    return (
      <div className="flex min-h-[500px] items-center justify-center px-6 text-center text-[13px] text-white/60">
        {errorText}
      </div>
    );
  }
  if (loading || !blobUrl) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-white/60" />
      </div>
    );
  }
  return <iframe src={blobUrl} title={title} className="h-[70vh] min-h-[500px] w-full rounded-lg bg-white" />;
}
