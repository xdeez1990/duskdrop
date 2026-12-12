// src/db/index.ts
import { drizzle as drizzleD1 } from "drizzle-orm/d1";
import { drizzle as drizzleLibsql } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import type { D1Database } from "@cloudflare/workers-types";
import * as schema from "./schema";

let _localDb: ReturnType<typeof drizzleLibsql> | null = null;

function getLocalDb() {
  if (_localDb) return _localDb;
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is required for local development");
  }
  const client = createClient({ url });
  _localDb = drizzleLibsql(client, { schema });
  return _localDb;
}

/**
 * Универсальная функция получения БД.
 * Явно указываем возвращаемый тип через union, чтобы TS не выводил сломанное пересечение методов.
 */
export function getDb(env?: any): ReturnType<typeof drizzleLibsql> | ReturnType<typeof drizzleD1> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { getCloudflareContext } = require("@opennextjs/cloudflare");
    const ctx = getCloudflareContext();
    if (env || ctx?.env?.DB) {
      return drizzleD1((env || ctx?.env)?.DB as D1Database, { schema });
    }
  } catch {
    // Не на Cloudflare Workers — используем локальную БД
  }
  return getLocalDb();
}

// ✅ Экспорт для совместимости со старым кодом (локальная разработка)
export const db = getLocalDb();

export { schema };
export type { D1Database };