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
  return request<TokenResponse>("/auth/signin", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function signup(
  name: string,
  phoneNumber: string,
  email: string,
  password: string,
) {
  return request<TokenResponse>("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ name, phoneNumber, email, password }),
  });
}
