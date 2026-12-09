// Regression tests for the 5 bug reports in README.md. Written BEFORE the fixes (all red first).
import request from "supertest";
import { describe, it, expect, beforeEach } from "vitest";
import { app } from "../src/app.js";
import { reset } from "../src/store.js";

beforeEach(() => reset());

describe("bug reports", () => {
  it("#1 page 1 starts with the first task", async () => {
    const res = await request(app).get("/api/tasks?page=1&limit=3");
    expect(res.body.items.map((t) => t.title)).toEqual(["Write PRD draft", "Set up repo", "Design login page"]);
  });

  it("#2 search is case-insensitive", async () => {
    const res = await request(app).get("/api/tasks?q=write");
    expect(res.body.items.map((t) => t.title).sort()).toEqual(["Write PRD draft", "write test plan"]);
  });

  it("#3 done=false returns the unfinished tasks and done=true the finished ones", async () => {
    await request(app).patch("/api/tasks/2").set("x-user-id", "1").send({ done: true });
    const open = await request(app).get("/api/tasks?done=false&limit=100");
    const finished = await request(app).get("/api/tasks?done=true&limit=100");
    expect(open.body.total).toBe(6);
    expect(open.body.items.every((t) => t.done === false)).toBe(true);
    expect(finished.body.items.map((t) => t.id)).toEqual([2]);
  });

  it("#4 a user cannot delete another user's task", async () => {
    const res = await request(app).delete("/api/tasks/1").set("x-user-id", "2"); // task 1 belongs to user 1
    expect(res.status).toBe(403);
    const list = await request(app).get("/api/tasks?limit=100");
    expect(list.body.items.some((t) => t.id === 1)).toBe(true);
  });

  it("#5 tags of one task do not leak into the next task", async () => {
    await request(app).post("/api/tasks").set("x-user-id", "1").send({ title: "Fix prod bug", tags: ["urgent"] });
    const res = await request(app).post("/api/tasks").set("x-user-id", "2").send({ title: "Plan picnic" });
    expect(res.body.tags).toEqual([]);
  });
});
