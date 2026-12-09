import knexFactory, { Knex } from "knex";

/**
 * Creates a Knex instance from a DATABASE_URL.
 * - `postgres://…` / `postgresql://…` → PostgreSQL (production: Neon / Supabase; add `?sslmode=require`)
 * - `file:./dev.db` or `:memory:`      → SQLite (local dev and tests)
 */
export function createDb(databaseUrl: string): Knex {
  if (/^postgres(ql)?:\/\//.test(databaseUrl)) {
    return knexFactory({
      client: "pg",
      connection: databaseUrl,
      pool: { min: 0, max: 10 },
    });
  }
  const filename = databaseUrl === ":memory:" ? ":memory:" : databaseUrl.replace(/^file:/, "");
  return knexFactory({
    client: "better-sqlite3",
    connection: { filename },
    useNullAsDefault: true,
    pool: { min: 1, max: 1 },
  });
}
