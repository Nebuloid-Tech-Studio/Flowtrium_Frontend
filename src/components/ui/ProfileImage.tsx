"use client";

import { useState, type ReactNode } from "react";
import { resolveImageUrl } from "@/lib/image-url";

export default function ProfileImage({ src, alt, className, fallback }: {
  src?: string | null;
  alt: string;
  className?: string;
  fallback: ReactNode;
}) {
  const url = resolveImageUrl(src);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  if (!url || failedUrl === url) return <>{fallback}</>;
  return <img src={url} alt={alt} className={className} onError={() => setFailedUrl(url)} />;
}
