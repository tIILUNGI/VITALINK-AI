import { beforeEach, describe, expect, it } from "vitest";
import { demoRequest } from "./demo";

const memory = new Map<string, string>();

beforeEach(() => {
  memory.clear();
  (globalThis as any).localStorage = {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => { memory.set(key, value); },
    removeItem: (key: string) => { memory.delete(key); },
    clear: () => { memory.clear(); },
    key: (index: number) => Array.from(memory.keys())[index] ?? null,
    get length() { return memory.size; },
  };
});

function jsonBody(value: unknown) {
  return JSON.stringify(value);
}

describe("demo backend", () => {
  it("authenticates the demo operator and returns a token", async () => {
    const result = await demoRequest<{ token: string; user: any }>("/auth/login", {
      method: "POST",
      body: jsonBody({ email: "operator@vitalink.ai", password: "demo1234" }),
    });
    expect(result.token).toContain("demo.");
    expect(result.user.email).toBe("operator@vitalink.ai");
    expect(result.user.role).toBe("OPERATOR");
  });

  it("rejects invalid demo credentials", async () => {
    await expect(
      demoRequest("/auth/login", {
        method: "POST",
        body: jsonBody({ email: "operator@vitalink.ai", password: "wrong-password" }),
      })
    ).rejects.toThrow("Invalid email or password");
  });

  it("creates a public report and exposes it in submissions and twins", async () => {
    const form = new FormData();
    form.append(
      "data",
      jsonBody({
        type: "REPORT",
        title: "Relato de teste unitario",
        content: "Conteudo do relato de teste.",
        source: "public-portal",
      })
    );

    const created = await demoRequest<{ submission: any }>("/submissions/public", {
      method: "POST",
      body: form,
    });

    const submissions = await demoRequest<{ submissions: any[] }>("/submissions");
    expect(submissions.submissions[0].id).toBe(created.submission.id);
    expect(submissions.submissions[0].title).toBe("Relato de teste unitario");

    const twins = await demoRequest<{ twins: any[] }>("/twins");
    expect(twins.twins[0].name).toBe("Relato de teste unitario");
  });

  it("approves a pending action and updates its status", async () => {
    const before = await demoRequest<{ actions: any[] }>("/actions");
    const pending = before.actions.find((action) => action.status === "PENDING_APPROVAL");
    expect(pending).toBeTruthy();

    const updated = await demoRequest<{ action: any }>(`/actions/${pending.id}/approve`, {
      method: "POST",
      body: jsonBody({ approved: true }),
    });
    expect(updated.action.status).toBe("APPROVED");

    const after = await demoRequest<{ actions: any[] }>("/actions");
    expect(after.actions.find((action) => action.id === pending.id)?.status).toBe("APPROVED");
  });

  it("rejects, assigns and updates action status", async () => {
    const actions = (await demoRequest<{ actions: any[] }>("/actions")).actions;
    const pending = actions.find((a) => a.status === "PENDING_APPROVAL");
    const approved = actions.find((a) => a.status === "APPROVED");
    const assigned = actions.find((a) => a.status === "ASSIGNED");
    expect(pending).toBeTruthy();
    expect(approved).toBeTruthy();
    expect(assigned).toBeTruthy();

    const rejected = await demoRequest<{ action: any }>(`/actions/${pending.id}/approve`, {
      method: "POST",
      body: jsonBody({ approved: false, notes: "Rejected by test" }),
    });
    expect(rejected.action.status).toBe("REJECTED");

    const assignedRes = await demoRequest<{ action: any }>(`/actions/${approved.id}/assign`, {
      method: "POST",
      body: jsonBody({ assignee: "dispatch-team" }),
    });
    expect(assignedRes.action.status).toBe("ASSIGNED");

    const inProgress = await demoRequest<{ action: any }>(`/actions/${assigned.id}/status`, {
      method: "PATCH",
      body: jsonBody({ status: "IN_PROGRESS" }),
    });
    expect(inProgress.action.status).toBe("IN_PROGRESS");
  });

  it("returns dashboard, twins, notifications and supports read-all", async () => {
    const dashboard = await demoRequest<{ received: number; pending: number; bySeverity: Record<string, number> }>("/dashboard");
    expect(dashboard.received).toBeGreaterThan(0);
    expect(dashboard.pending).toBeGreaterThanOrEqual(0);
    expect(Object.keys(dashboard.bySeverity).length).toBeGreaterThan(0);

    const twins = await demoRequest<{ twins: any[] }>("/twins");
    expect(twins.twins.length).toBeGreaterThan(0);
    const detail = await demoRequest<{ twin: any }>(`/twins/${twins.twins[0].id}`);
    expect(detail.twin.id).toBe(twins.twins[0].id);
    const events = await demoRequest<{ events: any[] }>(`/twins/${twins.twins[0].id}/events`);
    expect(Array.isArray(events.events)).toBe(true);

    const before = await demoRequest<{ notifications: any[]; unread: number }>("/notifications");
    expect(before.notifications.length).toBeGreaterThan(0);
    expect(before.unread).toBeGreaterThan(0);
    await demoRequest("/notifications/read-all", { method: "POST", body: jsonBody({}) });
    const after = await demoRequest<{ notifications: any[]; unread: number }>("/notifications");
    expect(after.unread).toBe(0);
  });

  it("persists settings and exposes audit logs", async () => {
    const settings = await demoRequest<{ settings: any[] }>("/settings");
    expect(settings.settings.length).toBeGreaterThan(0);

    const updated = await demoRequest<{ settings: any[] }>("/settings", {
      method: "PUT",
      body: jsonBody({ settings: [{ key: "platform.language", value: "en", category: "general" }] }),
    });
    expect(updated.settings.find((s) => s.key === "platform.language")?.value).toBe("en");

    const audit = await demoRequest<{ logs: any[] }>("/audit-logs");
    expect(audit.logs.length).toBeGreaterThan(0);
    expect(audit.logs[0]).toHaveProperty("action");
  });

  it("handles auth helpers and profile update in demo mode", async () => {
    const forgot = await demoRequest<{ ok: boolean; devResetUrl: string }>("/auth/forgot-password", {
      method: "POST",
      body: jsonBody({ email: "operator@vitalink.ai" }),
    });
    expect(forgot.ok).toBe(true);
    expect(forgot.devResetUrl).toContain("/reset-password?token=");

    const reset = await demoRequest<{ ok: boolean }>("/auth/reset-password", {
      method: "POST",
      body: jsonBody({ token: "demo-token", password: "demo1234", confirmPassword: "demo1234" }),
    });
    expect(reset.ok).toBe(true);

    const login = await demoRequest<{ token: string; user: any }>("/auth/login", {
      method: "POST",
      body: jsonBody({ email: "operator@vitalink.ai", password: "demo1234" }),
    });
    localStorage.setItem("vitalink_auth", JSON.stringify({ token: login.token, user: login.user }));

    const me = await demoRequest<{ user: any }>("/auth/me");
    expect(me.user.email).toBe("operator@vitalink.ai");

    const profile = await demoRequest<{ user: any }>("/auth/profile", {
      method: "PATCH",
      body: jsonBody({ name: "Operador Atualizado" }),
    });
    expect(profile.user.name).toBe("Operador Atualizado");
  });
});
