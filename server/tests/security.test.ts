import request from "supertest";
import { describe, expect, it } from "vitest";
import { makeTestApp } from "./helpers.js";

// Session 7 – regression tests for the security fixes (docs/security-report.md).
describe("Fix 1 – errors do not leak internals", () => {
  it("returns a generic 500 without stack trace or DB message when the database fails", async () => {
    const { app, db } = await makeTestApp();
    await db.destroy(); // every query will now throw

    const res = await request(app).get("/api/books");
    expect(res.status).toBe(500);
    expect(res.body.error).toBe("Internal error");
    expect(JSON.stringify(res.body)).not.toMatch(/stack|knex|sqlite|at \w+ \(/i);
  });
});

describe("Fix 2 – no hard-coded JWT secret", () => {
  it("refuses to start in production without a strong JWT_SECRET", async () => {
    const { resolveJwtSecret } = await import("../src/config.js");
    expect(() => resolveJwtSecret({ NODE_ENV: "production" })).toThrow(/JWT_SECRET/);
    expect(() => resolveJwtSecret({ NODE_ENV: "production", JWT_SECRET: "short" })).toThrow(/32/);
    const strong = "x".repeat(32);
    expect(resolveJwtSecret({ NODE_ENV: "production", JWT_SECRET: strong })).toBe(strong);
  });

  it("never falls back to the old constant 'dev-secret' in development", async () => {
    const { resolveJwtSecret } = await import("../src/config.js");
    const dev = resolveJwtSecret({ NODE_ENV: "development" });
    expect(dev).not.toBe("dev-secret");
    expect(dev.length).toBeGreaterThanOrEqual(32);
  });
});

describe("Fix 4 – CORS only for our frontend + security headers", () => {
  it("does not send Access-Control-Allow-Origin to an unknown origin", async () => {
    const { app } = await makeTestApp();
    const res = await request(app).get("/api/books").set("Origin", "https://evil.example");
    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("allows the configured frontend origin", async () => {
    const { app } = await makeTestApp({ corsOrigins: ["https://bookswap.example"] });
    const res = await request(app).get("/api/books").set("Origin", "https://bookswap.example");
    expect(res.headers["access-control-allow-origin"]).toBe("https://bookswap.example");
  });

  it("sends basic security headers and hides X-Powered-By", async () => {
    const { app } = await makeTestApp();
    const res = await request(app).get("/api/books");
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });
});

describe("Fix 5 – sign-in brute force is rate limited", () => {
  it("returns 429 after 10 failed sign-ins from the same client within 15 minutes", async () => {
    const { app } = await makeTestApp();
    const attempt = () => request(app).post("/api/auth/login").send({ email: "x@example.com", password: "guess-guess" });
    for (let i = 0; i < 10; i++) expect((await attempt()).status).toBe(401);
    const blocked = await attempt();
    expect(blocked.status).toBe(429);
    expect(blocked.body.error).toMatch(/too many/i);
  });
});
