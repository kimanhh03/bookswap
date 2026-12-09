import { Knex } from "knex";

interface Migration {
  name: string;
  up(knex: Knex): Promise<void>;
  down(knex: Knex): Promise<void>;
}

/** All schema changes, in order. Never edit a migration that has been merged – add a new one. */
export const migrations: Migration[] = [
  {
    name: "001_create_books",
    async up(knex) {
      await knex.schema.createTable("books", (t) => {
        t.increments("id").primary();
        t.string("title", 120).notNullable();
        t.string("author", 80);
        t.string("course_code", 20);
        t.string("condition", 10).notNullable().defaultTo("good");
        t.string("status", 10).notNullable().defaultTo("available");
        t.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
      });
    },
    async down(knex) {
      await knex.schema.dropTable("books");
    },
  },
];

const source: Knex.MigrationSource<Migration> = {
  getMigrations: async () => migrations,
  getMigrationName: (m) => m.name,
  getMigration: async (m) => m,
};

export async function migrateLatest(knex: Knex): Promise<void> {
  await knex.migrate.latest({ migrationSource: source });
}
