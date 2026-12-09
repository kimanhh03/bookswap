import "dotenv/config";
import { createDb } from "./knex.js";
import { migrateLatest } from "./migrations.js";

const db = createDb(process.env.DATABASE_URL ?? "file:./dev.db");
await migrateLatest(db);
console.log("Migrations applied");
await db.destroy();
