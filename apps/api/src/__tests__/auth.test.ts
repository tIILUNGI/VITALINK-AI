import { describe, expect, it } from "vitest";
import { hashPassword, signToken, verifyPassword, verifyToken } from "../shared/auth";

describe("password hashing", () => {
  it("hashes passwords and verifies the original value", async () => {
    const hash = await hashPassword("demo1234");
    expect(hash).not.toBe("demo1234");
    await expect(verifyPassword("demo1234", hash)).resolves.toBe(true);
  });

  it("rejects an incorrect password", async () => {
    const hash = await hashPassword("demo1234");
    await expect(verifyPassword("wrong-password", hash)).resolves.toBe(false);
  });
});

describe("JWT session tokens", () => {
  const user = {
    id: "user-1",
    email: "operator@vitalink.ai",
    name: "Operator",
    role: "OPERATOR" as const,
    organizationId: null,
  };

  it("signs and verifies a token", () => {
    const token = signToken(user);
    const decoded = verifyToken(token);
    expect(decoded.id).toBe(user.id);
    expect(decoded.email).toBe(user.email);
    expect(decoded.role).toBe("OPERATOR");
  });

  it("rejects a malformed token", () => {
    expect(() => verifyToken("not-a-token")).toThrow();
  });
});
