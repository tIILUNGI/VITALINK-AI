import { describe, expect, it } from "vitest";
import {
  actionStatusSchema,
  createActionSchema,
  createSubmissionSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "@vitalink/validation";

describe("authentication schemas", () => {
  it("accepts a valid login payload", () => {
    expect(loginSchema.parse({ email: "operator@vitalink.ai", password: "demo1234" }).email).toBe("operator@vitalink.ai");
  });

  it("rejects malformed emails", () => {
    expect(loginSchema.safeParse({ email: "not-an-email", password: "demo1234" }).success).toBe(false);
  });

  it("requires matching registration passwords", () => {
    const result = registerSchema.safeParse({
      name: "Ana Silva",
      email: "ana@example.com",
      password: "password123",
      confirmPassword: "different123",
    });
    expect(result.success).toBe(false);
  });

  it("requires strong enough reset passwords", () => {
    expect(resetPasswordSchema.safeParse({ token: "a".repeat(32), password: "short", confirmPassword: "short" }).success).toBe(false);
  });
});

describe("operational schemas", () => {
  it("accepts a submission with coordinates", () => {
    const parsed = createSubmissionSchema.parse({
      type: "REPORT",
      title: "Flood in the lower district",
      content: "Water reached the main road",
      location: { lat: 38.72, lng: -9.14, label: "Lisbon" },
    });
    expect(parsed.location?.lat).toBe(38.72);
  });

  it("rejects out of range coordinates", () => {
    expect(createSubmissionSchema.safeParse({ type: "LOCATION", location: { lat: 120, lng: 0 } }).success).toBe(false);
  });

  it("defaults human approval for actions", () => {
    const parsed = createActionSchema.parse({ title: "Evacuate", description: "Move residents to safety" });
    expect(parsed.requiresHumanApproval).toBe(true);
    expect(parsed.priority).toBe("MEDIUM");
  });

  it("rejects unknown action statuses", () => {
    expect(actionStatusSchema.safeParse({ status: "DONE" }).success).toBe(false);
  });
});
