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
}

interface RequestRow {
  id: number;
  book_id: number;
  requester_id: number;
  message: string;
  status: RequestStatus;
  created_at: string | Date;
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
});

export function requestService(db: Knex) {
  return {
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
