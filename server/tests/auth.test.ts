import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { makeTestApp, signUp } from "./helpers.js";

describe("Auth API (US-02)", () => {
  let app: Awaited<ReturnType<typeof makeTestApp>>["app"];
  let db: Awaited<ReturnType<typeof makeTestApp>>["db"];

  beforeEach(async () => {
    ({ app, db } = await makeTestApp());
  });

  it("signs up, returns a token that works for /me, and never stores the plain password", async () => {
    const { token } = await signUp(app, "Anh@Example.com", "Kim Anh");
    const me = await request(app).get("/api/auth/me").set("Authorization", `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.user).toEqual({ id: expect.any(Number), email: "anh@example.com", name: "Kim Anh" });

    const row = await db("users").first();
    expect(row.password_hash).not.toContain("password123");
    expect(row.password_hash).toMatch(/^\$2[aby]\$/); // bcrypt hash
  });

  it("returns 409 for an email that is already registered (any letter case)", async () => {
    await signUp(app, "anh@example.com");
    const res = await request(app)
      .post("/api/auth/signup")
      .send({ email: "ANH@example.com", name: "Again", password: "password123" });
    expect(res.status).toBe(409);
    expect(res.body.error).toBe("Email is already registered");
  });

  it("rejects passwords shorter than 8 characters", async () => {
    const res = await request(app).post("/api/auth/signup").send({ email: "a@b.co", name: "A", password: "1234567" });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/at least 8/);
  });

  it("gives the same 401 message for a wrong password and an unknown email", async () => {
    await signUp(app, "anh@example.com");
    const wrongPw = await request(app).post("/api/auth/login").send({ email: "anh@example.com", password: "nope-nope" });
    const noUser = await request(app).post("/api/auth/login").send({ email: "nobody@example.com", password: "nope-nope" });
    expect(wrongPw.status).toBe(401);
    expect(noUser.status).toBe(401);
    expect(wrongPw.body.error).toBe("Invalid email or password");
    expect(noUser.body.error).toBe(wrongPw.body.error);
  });

  it("rejects a tampered token", async () => {
    const { token } = await signUp(app, "anh@example.com");
    const tampered = token.slice(0, -2) + (token.endsWith("aa") ? "bb" : "aa");
    const res = await request(app).get("/api/auth/me").set("Authorization", `Bearer ${tampered}`);
    expect(res.status).toBe(401);
  });
});
