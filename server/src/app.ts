import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import { Knex } from "knex";
import { booksRouter } from "./routes/books.js";
import { authRouter } from "./routes/auth.js";
import { bookRequestsRouter, requestsRouter } from "./routes/requests.js";

export interface AppOptions {
  /** Origins allowed to call the API from a browser (the deployed frontend). Same-origin calls need none. */
  corsOrigins?: string[];
}

export function corsOriginsFromEnv(value = process.env.CORS_ORIGIN): string[] {
  return (value ?? "").split(",").map((o) => o.trim()).filter(Boolean);
}

export function createApp(db: Knex, options: AppOptions = {}) {
  const app = express();
  const allowed = options.corsOrigins ?? corsOriginsFromEnv();
  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({ origin: allowed }));
  app.use(express.json({ limit: "20kb" }));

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
