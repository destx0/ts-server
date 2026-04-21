import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

import * as schema from "./schema.js";
import { config, migrationConfig } from "../config.js";

const conn = postgres(config.dbURL);
export const db = drizzle(conn, { schema });

try {
  const migrationClient = postgres(config.dbURL, { max: 1 });
  await migrate(drizzle(migrationClient), migrationConfig);
} catch (e) {
  console.error("Migration failed:", e);
  process.exit(1);
}
