import { useAuthStore } from "../stores/auth";

const BASE = import.meta.env.VITE_API_URL || "/api/v1";

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = useAuthStore.getState().token;
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || "Request failed");
  }
  return res.json();
}

export const get = <T>(path: string) => api<T>(path);
export const post = <T>(path: string, body?: any) => api<T>(path, { method: "POST", body: body instanceof FormData ? body : JSON.stringify(body) });
export const patch = <T>(path: string, body?: any) => api<T>(path, { method: "PATCH", body: JSON.stringify(body) });
