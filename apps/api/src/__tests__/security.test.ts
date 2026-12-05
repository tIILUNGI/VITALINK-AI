import { describe, expect, it, vi } from "vitest";
import { rateLimit, resetRateLimits, securityHeaders } from "../middleware/security";

function mockResponse() {
  return {
    setHeader: vi.fn(),
    removeHeader: vi.fn(),
  } as any;
}

describe("security headers", () => {
  it("sets hardened response headers", () => {
    const res = mockResponse();
    const next = vi.fn();
    securityHeaders({} as any, res, next);
    expect(res.setHeader).toHaveBeenCalledWith("X-Content-Type-Options", "nosniff");
    expect(res.setHeader).toHaveBeenCalledWith("X-Frame-Options", "DENY");
    expect(res.removeHeader).toHaveBeenCalledWith("X-Powered-By");
    expect(next).toHaveBeenCalledOnce();
  });
});

describe("rate limiting", () => {
  it("blocks requests after the configured limit", () => {
    resetRateLimits();
    const limiter = rateLimit({ keyPrefix: "test", max: 2, windowMs: 60_000 });
    const req = { ip: "127.0.0.1" } as any;
    const next = vi.fn();

    limiter(req, mockResponse(), next);
    limiter(req, mockResponse(), next);
    limiter(req, mockResponse(), next);

    expect(next).toHaveBeenCalledTimes(3);
    const error = next.mock.calls[2][0];
    expect(error.status).toBe(429);
  });

  it("isolates buckets by IP address", () => {
    resetRateLimits();
    const limiter = rateLimit({ keyPrefix: "test-ip", max: 1, windowMs: 60_000 });
    const next = vi.fn();

    limiter({ ip: "10.0.0.1" } as any, mockResponse(), next);
    limiter({ ip: "10.0.0.2" } as any, mockResponse(), next);

    expect(next.mock.calls.every((call) => call.length === 0)).toBe(true);
  });
});
