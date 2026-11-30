"use client";

import { useEffect, useRef, useState } from "react";
import { BASE_URL, apiEndpointOf, authFetch, getAccessToken } from "@/lib/utils";

const BACKEND_ORIGIN = (() => {
  try {
    return (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/api\/?$/, "");
  } catch {
    return (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/api\/?$/, "");
  }
})();

/** A preview that has not arrived by now is treated as failed, so that its fallback shows. */
const PREVIEW_TIMEOUT_MS = 90_000;

function isApiUrl(url: string): boolean {
  return url.startsWith("/api/") || url.startsWith(`${BASE_URL}/`);
}

function toAbsoluteUrl(url: string): string {
  if (url.startsWith("http")) return url;
  if (url.startsWith("/api/")) {
    return `${BACKEND_ORIGIN}${url}`;
  }
  return url;
}

export function useBlobPreview(url: string | null | undefined): {
  blobUrl: string | null;
  loading: boolean;
  error: boolean;
} {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const prevUrlRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const blobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (!url) {
      setBlobUrl(null);
      blobUrlRef.current = null;
      setLoading(false);
      setError(false);
      prevUrlRef.current = null;
      return;
    }

    if (!isApiUrl(url)) {
      if (process.env.NODE_ENV === "development") {
        console.log("[BlobPreview] non-API URL, using directly:", url.substring(0, 80));
      }
      setBlobUrl(url);
      blobUrlRef.current = url;
      setLoading(false);
      setError(false);
      prevUrlRef.current = url;
      return;
    }

    if (prevUrlRef.current === url && blobUrl) return;
    prevUrlRef.current = url;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, PREVIEW_TIMEOUT_MS);

    setLoading(true);
    setError(false);

    const absoluteUrl = toAbsoluteUrl(url);

    if (process.env.NODE_ENV === "development") {
      const token = getAccessToken();
      console.log("[BlobPreview] requesting URL:", absoluteUrl);
      console.log("[BlobPreview] auth header present:", !!token);
    }

    const endpoint = apiEndpointOf(url);
    const request = endpoint
      ? authFetch(endpoint, { signal: controller.signal })
      : fetch(absoluteUrl, {
          headers: { Authorization: `Bearer ${getAccessToken()}` },
          signal: controller.signal,
        });

    request
      .then((res) => {
        if (process.env.NODE_ENV === "development") {
          console.log("[BlobPreview] response status:", res.status);
          console.log("[BlobPreview] response content-type:", res.headers.get("content-type"));
          console.log("[BlobPreview] response content-disposition:", res.headers.get("content-disposition"));
          console.log("[BlobPreview] response url:", res.url);
        }
        if (!res.ok) {
          return res.text().then((body) => {
            if (process.env.NODE_ENV === "development") {
              console.error("[BlobPreview] HTTP error body:", body.substring(0, 500));
            }
            throw new Error(`HTTP ${res.status}`);
          });
        }
        return res.blob();
      })
      .then((blob) => {
        if (process.env.NODE_ENV === "development") {
          console.log("[BlobPreview] blob size:", blob.size, "type:", blob.type);
        }
        if (controller.signal.aborted) return;
        const objectUrl = URL.createObjectURL(blob);
        if (prevUrlRef.current === url) {
          if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
          setBlobUrl(objectUrl);
          blobUrlRef.current = objectUrl;
          setLoading(false);
        } else {
          URL.revokeObjectURL(objectUrl);
        }
      })
      .catch((err) => {
        if (err?.name === "AbortError" && !timedOut) return;
        if (process.env.NODE_ENV === "development") {
          console.error("[BlobPreview] fetch error:", err?.message || err);
        }
        if (prevUrlRef.current === url) {
          setError(true);
          setLoading(false);
        }
      })
      .finally(() => clearTimeout(timer));

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [url]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    };
  }, []);

  return { blobUrl, loading, error };
}
