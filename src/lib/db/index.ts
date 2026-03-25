import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema.js";
import { readConfig } from "../../config.js";

const config = readConfig();

export const sql = postgres(config.dbUrl, {
  max: 1,
});

export const db = drizzle(sql, { schema });

