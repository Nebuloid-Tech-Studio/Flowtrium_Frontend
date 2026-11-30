import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("accessToken");
}

export function decodeAccessToken(): {
  userId?: number;
  email?: string;
  role?: string;
  orgId?: number;
} | null {
  const token = getAccessToken();
  if (!token) return null;
  try {
    const payload = token.split(".")[1];
    const decoded = JSON.parse(atob(payload));
    return {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
      orgId: decoded.orgId,
    };
  } catch {
    return null;
  }
}

export function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const token = getAccessToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export function isAccessTokenValid(): boolean {
  const token = getAccessToken();
  if (!token) return false;
  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) return false;
    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const payload = JSON.parse(atob(padded)) as { exp?: number };
    if (typeof payload.exp !== "number") return true;
    // 30s allowance guards against small client/server clock differences.
    return payload.exp * 1000 + 30_000 > Date.now();
  } catch {
    return false;
  }
}

export function isSuperAdmin(): boolean {
  return decodeAccessToken()?.role === "SUPERADMIN";
}

export function getHomePath(): string {
  return isSuperAdmin() ? "/super-admin" : "/dashboard";
}

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = localStorage.getItem("refreshToken");
  if (!refreshToken) return false;
  try {
    const res = await fetch(`${BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return false;
    const json = await res.json();
    localStorage.setItem("accessToken", json.data.accessToken);
    localStorage.setItem("refreshToken", json.data.refreshToken);
    return true;
  } catch {
    return false;
  }
}

/** For a file address on our API, the endpoint `authFetch` takes; null for any other address. */
export function apiEndpointOf(url: string): string | null {
  if (url.startsWith("/api/")) return url.slice("/api".length);
  return url.startsWith(`${BASE_URL}/`) ? url.slice(BASE_URL.length) : null;
}

export async function authFetch(endpoint: string, options: RequestInit = {}): Promise<Response> {
  const send = () => {
    const headers: Record<string, string> = {
      ...getAuthHeaders(),
      ...(options.headers as Record<string, string>),
    };
    // A file upload sets its own multipart content type; a JSON one would break it.
    if (options.body instanceof FormData) delete headers["Content-Type"];
    return fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
  };

  let res = await send();
  if (res.status === 401) {
    if (await refreshAccessToken()) {
      res = await send();
    } else {
      const loginPath = isSuperAdmin() ? "/super-admin" : "/auth";
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      window.location.href = loginPath;
    }
  }
  return res;
}
