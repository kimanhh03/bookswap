import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { makeTestApp, signUp } from "./helpers.js";

// US-05 – Answer requests and mark returns.
describe("Owner answers borrow requests (US-05)", () => {
  let app: Awaited<ReturnType<typeof makeTestApp>>["app"];
  let owner: { token: string };
  let minh: { token: string };
  let lan: { token: string };
  let bookId: number;

  const auth = (t: string) => ({ Authorization: `Bearer ${t}` });
  const ask = async (token: string) =>
    (await request(app).post(`/api/books/${bookId}/requests`).set(auth(token)).send({ message: "please" })).body.id as number;
  const act = (id: number, action: "accept" | "decline" | "return", token: string) =>
    request(app).post(`/api/requests/${id}/${action}`).set(auth(token));
  const book = async () => (await request(app).get(`/api/books/${bookId}`)).body;

  beforeEach(async () => {
    ({ app } = await makeTestApp());
    owner = await signUp(app, "owner@example.com", "Owner");
    minh = await signUp(app, "minh@example.com", "Minh");
    lan = await signUp(app, "lan@example.com", "Lan");
    bookId = (await request(app).post("/api/books").set(auth(owner.token)).send({ title: "Clean Code" })).body.id;
  });

  it("accept: request → accepted, book → lent, other pending requests → declined", async () => {
    const minhReq = await ask(minh.token);
    const lanReq = await ask(lan.token);

    const res = await act(minhReq, "accept", owner.token);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("accepted");
    expect((await book()).status).toBe("lent");

    const lanSent = await request(app).get("/api/requests/sent").set(auth(lan.token));
    expect(lanSent.body.find((r: { id: number }) => r.id === lanReq).status).toBe("declined");
  });

  it("decline: request → declined, book stays available", async () => {
    const id = await ask(minh.token);
    const res = await act(id, "decline", owner.token);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("declined");
    expect((await book()).status).toBe("available");
  });

  it("return: accepted request → returned, book → available again", async () => {
    const id = await ask(minh.token);
    await act(id, "accept", owner.token);
    const res = await act(id, "return", owner.token);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("returned");
    expect((await book()).status).toBe("available");
  });

  it("returns 403 when someone who is not the book owner tries any action, and changes nothing", async () => {
    const id = await ask(minh.token);
    for (const action of ["accept", "decline", "return"] as const) {
      const res = await act(id, action, lan.token);
      expect(res.status).toBe(403);
    }
    // the requester cannot accept their own request either
    expect((await act(id, "accept", minh.token)).status).toBe(403);
    expect((await book()).status).toBe("available");
  });

  it("returns 409 for an action that does not fit the current status", async () => {
    const id = await ask(minh.token);
    const returnPending = await act(id, "return", owner.token);
    expect(returnPending.status).toBe(409);
    expect(returnPending.body.error).toBe("Request is not accepted");

    await act(id, "decline", owner.token);
    const acceptDeclined = await act(id, "accept", owner.token);
    expect(acceptDeclined.status).toBe(409);
    expect(acceptDeclined.body.error).toBe("Request is not pending");
  });

  it("returns 404 'Request not found' for an unknown request", async () => {
    const res = await act(9999, "accept", owner.token);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe("Request not found");
  });

  it("lists incoming requests for the owner with book title and requester name", async () => {
    await ask(minh.token);
    const res = await request(app).get("/api/requests/incoming").set(auth(owner.token));
    expect(res.status).toBe(200);
    expect(res.body).toEqual([
      expect.objectContaining({ bookTitle: "Clean Code", requesterName: "Minh", status: "pending" }),
    ]);
    // a borrower has no incoming requests
    expect((await request(app).get("/api/requests/incoming").set(auth(minh.token))).body).toEqual([]);
  });
});
