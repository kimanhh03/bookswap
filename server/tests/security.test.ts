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
