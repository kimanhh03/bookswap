import { randomUUID } from "node:crypto";
import { IncomingMessage, ServerResponse } from "node:http";
import pino from "pino";
import { pinoHttp } from "pino-http";

export const logger = pino({
  level: process.env.LOG_LEVEL ?? (process.env.NODE_ENV === "test" || process.env.VITEST ? "silent" : "info"),
  // Never log credentials, even by accident.
  redact: ["req.headers.authorization", "req.headers.cookie", "*.password", "*.token"],
});

/** One JSON log line per request: method, path, status, duration (ms) and a request id. */
export const httpLogger = pinoHttp({
  logger,
  genReqId: (req: IncomingMessage, res: ServerResponse) => {
    const incoming = req.headers["x-request-id"];
    const id = typeof incoming === "string" && /^[\w-]{8,64}$/.test(incoming) ? incoming : randomUUID();
    res.setHeader("X-Request-Id", id);
    return id;
  },
  serializers: {
    req: (req) => ({ id: req.id, method: req.method, path: req.url?.split("?")[0] }),
    res: (res) => ({ status: res.statusCode }),
  },
  customLogLevel: (_req, res, err) => (err || res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info"),
  autoLogging: { ignore: (req) => req.url === "/health" },
  // The error handler already logs the real error with its stack; do not add pino-http's
  // generic "failed with status code 500" error object to the request line.
  customErrorMessage: (_req, res) => `request failed with status ${res.statusCode}`,
  customErrorObject: (_req, _res, _err, val) => ({ ...val, err: undefined }),
});
