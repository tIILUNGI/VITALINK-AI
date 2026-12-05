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
        title: "Relato de teste unitário",
        content: "Conteúdo do relato de teste.",
        source: "public-portal",
      })
    );

    const created = await demoRequest<{ submission: any }>("/submissions/public", {
      method: "POST",
      body: form,
    });

    const submissions = await demoRequest<{ submissions: any[] }>("/submissions");
    expect(submissions.submissions[0].id).toBe(created.submission.id);
    expect(submissions.submissions[0].title).toBe("Relato de teste unitário");

    const twins = await demoRequest<{ twins: any[] }>("/twins");
    expect(twins.twins[0].name).toBe("Relato de teste unitário");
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
});
