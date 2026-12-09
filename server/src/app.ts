import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import { Knex } from "knex";
import { booksRouter } from "./routes/books.js";
import { authRouter } from "./routes/auth.js";
import { bookRequestsRouter, requestsRouter } from "./routes/requests.js";

export function createApp(db: Knex) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.use("/api/auth", authRouter(db));
  app.use("/api/books/:bookId/requests", bookRequestsRouter(db));
  app.use("/api/books", booksRouter(db));
  app.use("/api/requests", requestsRouter(db));

  // Unexpected errors: full details stay in the server log, the client gets a generic message.
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(500).json({ error: "Internal error" });
  });

  return app;
}
