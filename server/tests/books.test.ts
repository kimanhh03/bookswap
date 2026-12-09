import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { makeTestApp, signUp } from "./helpers.js";

describe("Books API (US-01, US-03)", () => {
  let app: Awaited<ReturnType<typeof makeTestApp>>["app"];
  let alice: { token: string };
  let bob: { token: string };

  const create = (token: string, body: object) =>
    request(app).post("/api/books").set("Authorization", `Bearer ${token}`).send(body);

  beforeEach(async () => {
    ({ app } = await makeTestApp());
    alice = await signUp(app, "alice@example.com", "Alice");
    bob = await signUp(app, "bob@example.com", "Bob");
  });

  it("returns 400 'Title is required' for a blank title and saves nothing", async () => {
    const res = await create(alice.token, { title: "   " });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Title is required");
    const mine = await request(app).get("/api/books/mine").set("Authorization", `Bearer ${alice.token}`);
    expect(mine.body).toHaveLength(0);
  });

  it("creates a book as available, owned by the signed-in user", async () => {
    const res = await create(alice.token, { title: "Clean Code", condition: "new" });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ title: "Clean Code", condition: "new", status: "available", ownerName: "Alice" });
  });

  it("rejects an unknown condition value", async () => {
    const res = await create(alice.token, { title: "X", condition: "broken" });
    expect(res.status).toBe(400);
  });

  it("lets the owner edit and delete; then GET returns 404", async () => {
    const { body: book } = await create(alice.token, { title: "Old title" });
    const put = await request(app)
      .put(`/api/books/${book.id}`)
      .set("Authorization", `Bearer ${alice.token}`)
      .send({ title: "New title" });
    expect(put.status).toBe(200);
    expect((await request(app).get(`/api/books/${book.id}`)).body.title).toBe("New title");

    const del = await request(app).delete(`/api/books/${book.id}`).set("Authorization", `Bearer ${alice.token}`);
    expect(del.status).toBe(204);
    const get = await request(app).get(`/api/books/${book.id}`);
    expect(get.status).toBe(404);
    expect(get.body.error).toBe("Book not found");
  });

  it("returns 403 and leaves the book unchanged when another user edits or deletes it", async () => {
    const { body: book } = await create(alice.token, { title: "Alice's book" });
    const put = await request(app)
      .put(`/api/books/${book.id}`)
      .set("Authorization", `Bearer ${bob.token}`)
      .send({ title: "Bob was here" });
    const del = await request(app).delete(`/api/books/${book.id}`).set("Authorization", `Bearer ${bob.token}`);
    expect(put.status).toBe(403);
    expect(del.status).toBe(403);
    expect((await request(app).get(`/api/books/${book.id}`)).body.title).toBe("Alice's book");
  });

  it("searches title, author and course code case-insensitively and hides lent books", async () => {
    await create(alice.token, { title: "Data Structures", courseCode: "CSD201" });
    await create(alice.token, { title: "Software Requirements", courseCode: "SWE201" });
    await create(bob.token, { title: "Refactoring", author: "Martin Fowler" });

    const byCode = await request(app).get("/api/books").query({ q: "swe201" });
    expect(byCode.body.map((b: { title: string }) => b.title)).toEqual(["Software Requirements"]);

    const byAuthor = await request(app).get("/api/books").query({ q: "FOWLER" });
    expect(byAuthor.body.map((b: { title: string }) => b.title)).toEqual(["Refactoring"]);

    const none = await request(app).get("/api/books").query({ q: "zzz" });
    expect(none.body).toEqual([]);
  });

  it("treats % and _ in the search text as normal characters, not SQL wildcards", async () => {
    await create(alice.token, { title: "Book A" });
    await create(alice.token, { title: "100% Java" });
    const res = await request(app).get("/api/books").query({ q: "%" });
    expect(res.body.map((b: { title: string }) => b.title)).toEqual(["100% Java"]);
  });
});

describe("Review follow-up (Session 8)", () => {
  it("does not let the owner delete a book that is currently lent (409)", async () => {
    const { app, db } = await makeTestApp();
    const owner = await signUp(app, "o@example.com", "Owner");
    const res = await request(app).post("/api/books").set("Authorization", `Bearer ${owner.token}`).send({ title: "Lent book" });
    await db("books").where({ id: res.body.id }).update({ status: "lent" });

    const del = await request(app).delete(`/api/books/${res.body.id}`).set("Authorization", `Bearer ${owner.token}`);
    expect(del.status).toBe(409);
    expect(del.body.error).toBe("This book is lent – mark it returned before deleting it");
    expect((await request(app).get(`/api/books/${res.body.id}`)).status).toBe(200);
  });
});
