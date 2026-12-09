import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { makeTestApp, signUp } from "./helpers.js";

// US-04 – Request to borrow a book. One test per acceptance criterion (+ auth).
describe("POST /api/books/:id/requests (US-04)", () => {
  let app: Awaited<ReturnType<typeof makeTestApp>>["app"];
  let db: Awaited<ReturnType<typeof makeTestApp>>["db"];
  let owner: { token: string };
  let borrower: { token: string; user: { id: number } };
  let bookId: number;

  beforeEach(async () => {
    ({ app, db } = await makeTestApp());
    owner = await signUp(app, "owner@example.com", "Owner");
    borrower = await signUp(app, "borrower@example.com", "Borrower");
    const book = await request(app)
      .post("/api/books")
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ title: "Clean Code", courseCode: "SWE201", condition: "good" });
    bookId = book.body.id;
  });

  it("saves a pending request for an available book owned by someone else (201)", async () => {
    const res = await request(app)
      .post(`/api/books/${bookId}/requests`)
      .set("Authorization", `Bearer ${borrower.token}`)
      .send({ message: "Can I borrow it for CSD201 this semester?" });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      bookId,
      requesterId: borrower.user.id,
      status: "pending",
      message: "Can I borrow it for CSD201 this semester?",
    });
  });

  it("rejects a message longer than 300 characters (400)", async () => {
    const res = await request(app)
      .post(`/api/books/${bookId}/requests`)
      .set("Authorization", `Bearer ${borrower.token}`)
      .send({ message: "x".repeat(301) });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/300/);
  });

  it("does not let the owner request their own book (400)", async () => {
    const res = await request(app)
      .post(`/api/books/${bookId}/requests`)
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ message: "mine" });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("You cannot borrow your own book");
  });

  it("rejects a second pending request from the same user (409)", async () => {
    const send = () =>
      request(app)
        .post(`/api/books/${bookId}/requests`)
        .set("Authorization", `Bearer ${borrower.token}`)
        .send({ message: "please" });

    expect((await send()).status).toBe(201);
    const second = await send();
    expect(second.status).toBe(409);
    expect(second.body.error).toBe("You already requested this book");
  });

  it("rejects a request for a lent book (409)", async () => {
    // Accepting requests is US-05, so put the book in the "lent" state directly.
    await db("books").where({ id: bookId }).update({ status: "lent" });

    const res = await request(app)
      .post(`/api/books/${bookId}/requests`)
      .set("Authorization", `Bearer ${borrower.token}`)
      .send({ message: "late" });

    expect(res.status).toBe(409);
    expect(res.body.error).toBe("Book is not available");
  });

  it("returns 404 for a book that does not exist", async () => {
    const res = await request(app)
      .post(`/api/books/9999/requests`)
      .set("Authorization", `Bearer ${borrower.token}`)
      .send({ message: "hi" });
    expect(res.status).toBe(404);
    // Weak-test fix: without this line the test also passed BEFORE the route existed
    // (Express' default 404). Now it checks our own rule.
    expect(res.body.error).toBe("Book not found");
  });

  it("requires sign-in (401)", async () => {
    const res = await request(app).post(`/api/books/${bookId}/requests`).send({ message: "hi" });
    expect(res.status).toBe(401);
  });
});
