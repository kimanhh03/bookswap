import request from "supertest";
import { AppOptions, createApp } from "../src/app.js";
import { createDb } from "../src/db/knex.js";
import { migrateLatest } from "../src/db/migrations.js";

/** A fresh app with its own in-memory SQLite database (never touches dev.db). */
export async function makeTestApp(options: AppOptions = { corsOrigins: [] }) {
  const db = createDb(":memory:");
  await migrateLatest(db);
  const app = createApp(db, options);
  return { app, db };
}

export async function signUp(app: Parameters<typeof request>[0], email: string, name = "Test User") {
  const res = await request(app).post("/api/auth/signup").send({ email, name, password: "password123" });
  if (res.status !== 201) throw new Error(`signUp failed: ${res.status} ${JSON.stringify(res.body)}`);
  return { token: res.body.token as string, user: res.body.user as { id: number; name: string } };
}
