import { Knex } from "knex";
import { parseDbDate } from "./books.js";

export type RequestStatus = "pending" | "accepted" | "declined" | "returned";

export interface BorrowRequest {
  id: number;
  bookId: number;
  requesterId: number;
  message: string;
  status: RequestStatus;
  createdAt: string;
  bookTitle?: string;
  requesterName?: string;
  ownerName?: string;
}

export type RequestAction = "accept" | "decline" | "return";

interface RequestRow {
  id: number;
  book_id: number;
  requester_id: number;
  message: string;
  status: RequestStatus;
  created_at: string | Date;
  book_title?: string;
  requester_name?: string;
  owner_name?: string;
}

/** A business rule was broken; `status` is the HTTP status the route should return. */
export class RequestRuleError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

const toRequest = (r: RequestRow): BorrowRequest => ({
  id: r.id,
  bookId: r.book_id,
  requesterId: r.requester_id,
  message: r.message,
  status: r.status,
  createdAt: parseDbDate(r.created_at),
  ...(r.book_title !== undefined && { bookTitle: r.book_title }),
  ...(r.requester_name !== undefined && { requesterName: r.requester_name }),
  ...(r.owner_name !== undefined && { ownerName: r.owner_name }),
});

export function requestService(db: Knex) {
  const withDetails = () =>
    db<RequestRow>("borrow_requests as r")
      .join("books as b", "b.id", "r.book_id")
      .join("users as requester", "requester.id", "r.requester_id")
      .join("users as owner", "owner.id", "b.owner_id")
      .select("r.*", "b.title as book_title", "requester.name as requester_name", "owner.name as owner_name")
      .orderBy("r.id", "desc");

  return {
    async incoming(ownerId: number): Promise<BorrowRequest[]> {
      return (await withDetails().where("b.owner_id", ownerId)).map(toRequest);
    },

    async sent(requesterId: number): Promise<BorrowRequest[]> {
      return (await withDetails().where("r.requester_id", requesterId)).map(toRequest);
    },

    /**
     * Owner-only state change. accept: pending→accepted (book→lent, other pending→declined);
     * decline: pending→declined; return: accepted→returned (book→available). Runs in one transaction.
     */
    async act(requestId: number, ownerId: number, action: RequestAction): Promise<BorrowRequest> {
      return db.transaction(async (trx) => {
        const req = await trx<RequestRow>("borrow_requests").where({ id: requestId }).first();
        if (!req) throw new RequestRuleError("Request not found", 404);
        const book = await trx("books").where({ id: req.book_id }).first();
        if (!book || book.owner_id !== ownerId) {
          throw new RequestRuleError("Only the book owner can answer this request", 403);
        }

        if (action === "accept" || action === "decline") {
          if (req.status !== "pending") throw new RequestRuleError("Request is not pending", 409);
        } else if (req.status !== "accepted") {
          throw new RequestRuleError("Request is not accepted", 409);
        }

        if (action === "accept") {
          // Conditional update: only one concurrent "accept" can flip the book from available to lent.
          const flipped = await trx("books").where({ id: req.book_id, status: "available" }).update({ status: "lent" });
          if (flipped !== 1) throw new RequestRuleError("Book is not available", 409);
          await trx("borrow_requests").where({ id: requestId }).update({ status: "accepted" });
          await trx("borrow_requests")
            .where({ book_id: req.book_id, status: "pending" })
            .whereNot({ id: requestId })
            .update({ status: "declined" });
        } else if (action === "decline") {
          await trx("borrow_requests").where({ id: requestId }).update({ status: "declined" });
        } else {
          await trx("borrow_requests").where({ id: requestId }).update({ status: "returned" });
          await trx("books").where({ id: req.book_id }).update({ status: "available" });
        }

        const updated = await trx<RequestRow>("borrow_requests").where({ id: requestId }).first();
        return toRequest(updated as RequestRow);
      });
    },

    async create(bookId: number, requesterId: number, message: string): Promise<BorrowRequest> {
      const book = await db("books").where({ id: bookId }).first();
      if (!book) throw new RequestRuleError("Book not found", 404);
      if (book.owner_id === requesterId) throw new RequestRuleError("You cannot borrow your own book", 400);
      if (book.status !== "available") throw new RequestRuleError("Book is not available", 409);

      const duplicate = await db("borrow_requests")
        .where({ book_id: bookId, requester_id: requesterId, status: "pending" })
        .first();
      if (duplicate) throw new RequestRuleError("You already requested this book", 409);

      const [row] = await db<RequestRow>("borrow_requests")
        .insert({ book_id: bookId, requester_id: requesterId, message })
        .returning("*");
      return toRequest(row as RequestRow);
    },
  };
}
