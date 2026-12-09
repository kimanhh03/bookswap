import { randomBytes } from "node:crypto";

type Env = Record<string, string | undefined>;

export interface Config {
  nodeEnv: string;
  port: number;
  databaseUrl: string;
  corsOrigins: string[];
  /** Number of proxies in front of the app (Render: 1), so req.ip / rate limiting use the real client IP. */
  trustProxy: number;
  logLevel: string;
}

/**
 * JWT signing secret.
 * - production: JWT_SECRET is required and must be at least 32 characters, otherwise the server refuses to start.
 * - development/test: if JWT_SECRET is missing, a random secret is generated for this process
 *   (tokens stop working after a restart – that is fine locally, and nobody can guess it).
 */
export function resolveJwtSecret(env: Env = process.env): string {
  const secret = env.JWT_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (env.NODE_ENV === "production") {
    throw new Error(
      secret ? "JWT_SECRET must be at least 32 characters" : "JWT_SECRET is required in production",
    );
  }
  return randomBytes(32).toString("hex");
}

/** Reads and checks all configuration once at startup. Throws a clear message for anything missing. */
export function loadConfig(env: Env = process.env): Config {
  const nodeEnv = env.NODE_ENV ?? "development";
  const production = nodeEnv === "production";
  const missing = (name: string) => new Error(`${name} is required in production (see .env.example)`);

  resolveJwtSecret(env); // validates JWT_SECRET; the value itself is read in auth.ts

  if (production && !env.DATABASE_URL) throw missing("DATABASE_URL");
  if (production && !env.CORS_ORIGIN) throw missing("CORS_ORIGIN");

  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port <= 0) throw new Error(`PORT must be a positive integer, got "${env.PORT}"`);

  return {
    nodeEnv,
    port,
    databaseUrl: env.DATABASE_URL ?? "file:./dev.db",
    corsOrigins: (env.CORS_ORIGIN ?? "").split(",").map((o) => o.trim()).filter(Boolean),
    trustProxy: Number(env.TRUST_PROXY ?? 0),
    logLevel: env.LOG_LEVEL ?? (nodeEnv === "test" ? "silent" : "info"),
  };
}
