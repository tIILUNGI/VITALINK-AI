import { useAuthStore } from "../stores/auth";
import { demoRequest } from "./demo";

const BASE = import.meta.env.VITE_API_URL || "/api/v1";

// Static hosts do not provide the Express API. The same build still works as a
// fully functional demo by using the in-browser fallback in `services/demo.ts`.
const STATIC_HOSTS = /(^|\.)(vercel\.app|netlify\.app|pages\.dev|github\.io|surge\.sh)$/i;

function isStaticHosting(): boolean {
  if (import.meta.env.VITE_DEMO_MODE === "true") return true;
  if (typeof window === "undefined") return false;
  return STATIC_HOSTS.test(window.location.hostname) || window.location.protocol === "file:";
}

let demoMode = isStaticHosting();

function isMissingApi(status: number, contentType: string): boolean {
  if ([404, 405, 501, 502, 503, 504].includes(status)) return true;
  return !contentType.includes("application/json");
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (demoMode) return demoRequest<T>(path, options);

  const token = useAuthStore.getState().token;
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, { ...options, headers });
  } catch {
    // Network error, CORS failure or an unreachable API on a static deployment.
    demoMode = true;
    return demoRequest<T>(path, options);
  }

  const contentType = res.headers.get("content-type") || "";

  if (!res.ok) {
    if (isMissingApi(res.status, contentType)) {
      demoMode = true;
      return demoRequest<T>(path, options);
    }
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || "Request failed");
  }

  if (!contentType.includes("application/json")) {
    // A static host answered with index.html instead of the API.
    demoMode = true;
    return demoRequest<T>(path, options);
  }

  return res.json();
}

export const get = <T>(path: string) => api<T>(path);
export const post = <T>(path: string, body?: any) => api<T>(path, { method: "POST", body: body instanceof FormData ? body : JSON.stringify(body) });
export const patch = <T>(path: string, body?: any) => api<T>(path, { method: "PATCH", body: JSON.stringify(body) });
