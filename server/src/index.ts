import "dotenv/config";
import { createApp } from "./app.js";
import { createDb } from "./db/knex.js";
import { migrateLatest } from "./db/migrations.js";

const port = Number(process.env.PORT ?? 3000);
const db = createDb(process.env.DATABASE_URL ?? "file:./dev.db");
await migrateLatest(db);

createApp(db).listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
