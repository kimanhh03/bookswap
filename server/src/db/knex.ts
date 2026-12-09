import knexFactory, { Knex } from "knex";

/**
 * Creates a Knex instance from a DATABASE_URL.
 * - `file:./dev.db` or `:memory:` → SQLite (local dev and tests)
 */
export function createDb(databaseUrl: string): Knex {
  const filename = databaseUrl === ":memory:" ? ":memory:" : databaseUrl.replace(/^file:/, "");
  return knexFactory({
    client: "better-sqlite3",
    connection: { filename },
    useNullAsDefault: true,
    pool: { min: 1, max: 1 },
  });
}
