import "dotenv/config";
import type { MigrationConfig } from "drizzle-orm/migrator";

type APIConfig = {
  fileserverHits: number;
  dbURL: string;
};

export const config: APIConfig = {
  fileserverHits: 0,
  dbURL: process.env.DB_URL!,
};

export const migrationConfig: MigrationConfig = {
  migrationsFolder: "./src/db/migrations",
};
