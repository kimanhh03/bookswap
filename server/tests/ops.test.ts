import request from "supertest";
import { describe, expect, it } from "vitest";
import { makeTestApp } from "./helpers.js";
import { loadConfig } from "../src/config.js";

// Session 9 – production readiness.
describe("GET /health", () => {
  it("returns 200 { status: ok, db: ok } when the database answers", async () => {
    const { app } = await makeTestApp();
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok", db: "ok" });
  });

  it("returns 503 when the database is unreachable", async () => {
    const { app, db } = await makeTestApp();
    await db.destroy();
    const res = await request(app).get("/health");
    expect(res.status).toBe(503);
    expect(res.body).toEqual({ status: "error", db: "error" });
  });
});

describe("request ids", () => {
  it("returns an X-Request-Id header and puts the id in 500 responses", async () => {
    const { app, db } = await makeTestApp();
    await db.destroy();
    const res = await request(app).get("/api/books");
    expect(res.status).toBe(500);
    expect(res.headers["x-request-id"]).toMatch(/^[0-9a-f-]{36}$/);
    expect(res.body).toEqual({ error: "Internal error", requestId: res.headers["x-request-id"] });
  });
});

describe("loadConfig – fail fast", () => {
  const strong = "s".repeat(32);

  it("requires DATABASE_URL in production", () => {
    expect(() => loadConfig({ NODE_ENV: "production", JWT_SECRET: strong })).toThrow(/DATABASE_URL/);
  });

  it("requires CORS_ORIGIN in production", () => {
    expect(() =>
      loadConfig({ NODE_ENV: "production", JWT_SECRET: strong, DATABASE_URL: "postgres://u:p@h/db" }),
    ).toThrow(/CORS_ORIGIN/);
  });

  it("reads a valid production config", () => {
    const cfg = loadConfig({
      NODE_ENV: "production",
      JWT_SECRET: strong,
      DATABASE_URL: "postgres://u:p@h/db",
      CORS_ORIGIN: "https://bookswap.vercel.app",
      PORT: "10000",
      TRUST_PROXY: "1",
    });
    expect(cfg).toMatchObject({ port: 10000, corsOrigins: ["https://bookswap.vercel.app"], trustProxy: 1 });
  });

  it("uses safe local defaults in development", () => {
    const cfg = loadConfig({});
    expect(cfg).toMatchObject({ port: 3000, databaseUrl: "file:./dev.db", corsOrigins: [] });
  });
});
