"use client";

import { type MouseEventHandler, type ReactNode, useState } from "react";
import { Loader2 } from "lucide-react";
import { useBlobPreview } from "@/hooks/use-blob-preview";

interface BlobImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fallbackClassName?: string;
  onClick?: MouseEventHandler<HTMLImageElement>;
  /** Shown instead of "Failed to load" when the file can't be fetched. */
  errorText?: string;
  /** Shown in place of the image when it can't be fetched or isn't a picture the browser can draw. */
  fallback?: ReactNode;
}

export default function BlobImage({
  src,
  alt,
  className,
  fallbackClassName,
  onClick,
  errorText,
  fallback,
}: BlobImageProps) {
  const { blobUrl, loading, error } = useBlobPreview(src);
  // Remembered per picture, so that one that can't be drawn doesn't hide the next one.
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);
  const broken = !!blobUrl && brokenUrl === blobUrl;

  if ((error || broken) && fallback) return <>{fallback}</>;

  if (error || broken) {
    return (
      <div
        className={
          fallbackClassName ||
          "flex h-full w-full items-center justify-center bg-[#F6F7FB]"
        }
      >
        <span className="px-4 text-center text-[11px] text-[#9CA3AF]">{errorText ?? "Failed to load"}</span>
      </div>
    );
  }

  if (loading || !blobUrl) {
    return (
      <div
        className={
          fallbackClassName ||
          "flex h-full w-full items-center justify-center bg-[#F6F7FB]"
        }
      >
        <Loader2 className="h-4 w-4 animate-spin text-[#5665F8]" />
      </div>
    );
  }

  // biome-ignore lint/performance/noImgElement: image is served from backend via blob URL
  return (
    <img
      src={blobUrl}
      alt={alt}
      className={className}
      onClick={onClick}
      onError={() => setBrokenUrl(blobUrl)}
    />
  );
}
