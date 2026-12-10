import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required");
}

export const db = drizzle(databaseUrl, { schema });
