import { defineConfig } from "drizzle-kit";
import { config } from "./src/config.js";
import type { MigrationConfig } from "drizzle-orm/migrator";

export default defineConfig({
  schema: "src/db/schema.ts",
  out: "src/db/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: config.dbURL,
  },
});

const migrationConfig: MigrationConfig = {
  migrationsFolder: "./src/db/migrations",
};
