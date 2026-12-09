import { randomBytes } from "node:crypto";

type Env = Record<string, string | undefined>;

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
