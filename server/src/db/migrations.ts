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
  {
    name: "002_create_users",
    async up(knex) {
      await knex.schema.createTable("users", (t) => {
        t.increments("id").primary();
        t.string("email", 254).notNullable().unique();
        t.string("name", 80).notNullable();
        t.string("password_hash", 100).notNullable();
        t.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
      });
    },
    async down(knex) {
      await knex.schema.dropTable("users");
    },
  },
  {
    name: "003_books_owner",
    async up(knex) {
      await knex.schema.alterTable("books", (t) => {
        t.integer("owner_id").references("id").inTable("users").onDelete("CASCADE");
      });
    },
    async down(knex) {
      await knex.schema.alterTable("books", (t) => {
        t.dropColumn("owner_id");
      });
    },
  },
  {
    name: "004_create_borrow_requests",
    async up(knex) {
      await knex.schema.createTable("borrow_requests", (t) => {
        t.increments("id").primary();
        t.integer("book_id").notNullable().references("id").inTable("books").onDelete("CASCADE");
        t.integer("requester_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
        t.string("message", 300).notNullable().defaultTo("");
        t.string("status", 10).notNullable().defaultTo("pending");
        t.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
        t.index(["book_id", "status"]);
      });
    },
    async down(knex) {
      await knex.schema.dropTable("borrow_requests");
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
