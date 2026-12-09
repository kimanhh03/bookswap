import "dotenv/config";
import { loadConfig } from "./config.js";
import { createApp } from "./app.js";
import { createDb } from "./db/knex.js";
import { migrateLatest } from "./db/migrations.js";
import { logger } from "./logger.js";

let config;
try {
  config = loadConfig();
} catch (err) {
  // Fail fast with a clear message instead of starting half-configured.
  logger.fatal((err as Error).message);
  process.exit(1);
}

const db = createDb(config.databaseUrl);
await migrateLatest(db);

createApp(db, { corsOrigins: config.corsOrigins, trustProxy: config.trustProxy }).listen(config.port, () => {
  logger.info({ port: config.port, env: config.nodeEnv }, "API listening");
});
