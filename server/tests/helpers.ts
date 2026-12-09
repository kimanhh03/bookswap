import request from "supertest";
import { AppOptions, createApp } from "../src/app.js";
import { createDb } from "../src/db/knex.js";
import { migrateLatest } from "../src/db/migrations.js";

/**
 * A fresh app with its own empty database (never touches dev.db).
 * Default: in-memory SQLite. With TEST_DATABASE_URL=postgres://… the same tests run on PostgreSQL
 * (the public schema is dropped and re-created for every test – use a throw-away database!).
 */
export async function makeTestApp(options: AppOptions = { corsOrigins: [] }) {
  const url = process.env.TEST_DATABASE_URL;
  const db = createDb(url ?? ":memory:");
  if (url) {
    await db.raw("drop schema if exists public cascade");
    await db.raw("create schema public");
  }
  await migrateLatest(db);
  const app = createApp(db, options);
  return { app, db };
}

export async function signUp(app: Parameters<typeof request>[0], email: string, name = "Test User") {
  const res = await request(app).post("/api/auth/signup").send({ email, name, password: "password123" });
  if (res.status !== 201) throw new Error(`signUp failed: ${res.status} ${JSON.stringify(res.body)}`);
  return { token: res.body.token as string, user: res.body.user as { id: number; name: string } };
}
