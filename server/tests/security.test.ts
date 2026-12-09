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
