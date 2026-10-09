import { BASE_URL, getAuthHeaders } from "./utils";

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: string[];
}

interface TokenResponse {
  accessToken: string;
  refreshToken: string;
}

/** Returned instead of normal tokens when the account is awaiting deletion. */
export interface ClosureLoginResponse {
  closure: "organization" | "user";
  accessToken: string;
}

async function request<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<ApiResponse<T>> {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...(options?.headers as Record<string, string>),
    },
  });
  const json: ApiResponse<T> = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function signin(email: string, password: string) {
  return request<TokenResponse | ClosureLoginResponse>("/auth/signin", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function signout() {
  return request<null>("/auth/logout", { method: "POST" });
}

export async function signup(
  firstName: string,
  lastName: string,
  phoneNumber: string,
  email: string,
  password: string,
  companyName: string,
  businessAddress: string,
) {
  return request<TokenResponse>("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ firstName, lastName, phoneNumber, email, password, companyName, businessAddress }),
  });
}

export async function getCurrentUser() {
  return request<{
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    role: { id: number; name: string };
  }>("/auth/me");
}

