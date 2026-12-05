import { create } from "zustand";

interface User { id: string; email: string; name: string; role: string; organizationId?: string | null; avatarUrl?: string | null }
interface AuthState {
  token: string | null;
  user: User | null;
  setAuth: (token: string, user: User) => void;
  logout: () => void;
}

function readStoredAuth(): Pick<AuthState, "token" | "user"> {
  try {
    const stored = localStorage.getItem("vitalink_auth");
    if (!stored) return { token: null, user: null };
    const parsed = JSON.parse(stored);
    return {
      token: typeof parsed?.token === "string" ? parsed.token : null,
      user: parsed?.user ?? null,
    };
  } catch {
    localStorage.removeItem("vitalink_auth");
    return { token: null, user: null };
  }
}

const initial = readStoredAuth();

export const useAuthStore = create<AuthState>((set) => ({
  token: initial.token,
  user: initial.user,
  setAuth: (token, user) => { localStorage.setItem("vitalink_auth", JSON.stringify({ token, user })); set({ token, user }); },
  logout: () => { localStorage.removeItem("vitalink_auth"); set({ token: null, user: null }); },
}));
