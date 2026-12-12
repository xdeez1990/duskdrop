// src/db/index.ts
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { D1Database } from "@cloudflare/workers-types";
import { drizzle, type DrizzleD1Database } from "drizzle-orm/d1";
import * as schema from "./schema";

export type DbInstance = DrizzleD1Database<typeof schema>;

/**
 * Возвращает экземпляр базы данных Cloudflare D1.
 * Работает как в продакшене на Cloudflare Workers, так и локально через `wrangler dev`.
 */
export function getDb(env?: { DB?: D1Database }): DbInstance {
  const d1 = env?.DB ?? (getCloudflareContext()?.env as { DB?: D1Database })?.DB;

  if (!d1) {
    throw new Error(
      "Привязка Cloudflare D1 (DB) не найдена. Проверьте wrangler.toml или настройки Bindings."
    );
  }

  return drizzle(d1, { schema });
}

/**
 * Прокси-объект `db` для обратной совместимости со старыми импортами (`import { db } from "@/db"`).
 * Вызывает `getDb()` лениво только в момент обращения к таблице, а не при старте воркера.
 */
export const db: DbInstance = new Proxy({} as DbInstance, {
  get(_target, prop, receiver) {
    const instance = getDb();
    const value = Reflect.get(instance, prop, receiver);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

export { schema };
export type { D1Database };
