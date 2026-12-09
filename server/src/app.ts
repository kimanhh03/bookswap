import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import { Knex } from "knex";
import { httpLogger } from "./logger.js";
import { booksRouter } from "./routes/books.js";
import { authRouter } from "./routes/auth.js";
import { bookRequestsRouter, requestsRouter } from "./routes/requests.js";

export interface AppOptions {
  /** Origins allowed to call the API from a browser (the deployed frontend). Same-origin calls need none. */
  corsOrigins?: string[];
  /** Proxies in front of the app (Render = 1). */
  trustProxy?: number;
}

export function createApp(db: Knex, options: AppOptions = {}) {
  const app = express();
  const allowed = options.corsOrigins ?? [];
  app.disable("x-powered-by");
  if (options.trustProxy) app.set("trust proxy", options.trustProxy);
  app.use(httpLogger);
  app.use(helmet());
  app.use(cors({ origin: allowed }));
  app.use(express.json({ limit: "20kb" }));

  app.get("/health", async (_req, res) => {
    try {
      await db.raw("select 1");
      res.json({ status: "ok", db: "ok" });
    } catch {
      res.status(503).json({ status: "error", db: "error" });
    }
  });

  app.use("/api/auth", authRouter(db));
  app.use("/api/books/:bookId/requests", bookRequestsRouter(db));
  app.use("/api/books", booksRouter(db));
  app.use("/api/requests", requestsRouter(db));

  // Unexpected errors: full details (with stack) stay in the server log, the client gets a generic
  // message and the request id so support can find the log line.
  app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
    req.log.error({ err }, "unhandled error");
    res.status(500).json({ error: "Internal error", requestId: String(req.id) });
  });

  return app;
}
