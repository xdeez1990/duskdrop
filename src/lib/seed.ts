import { db } from "@/db";
import { snippets, type Snippet } from "@/db/schema";
import { and, desc, eq, gt, sql } from "drizzle-orm";

let seedChecked = false;

export async function ensureSeeded(): Promise<void> {
  if (seedChecked) return;

  try {
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(snippets);

    if (count === 0) {
      const now = Date.now();
      await db.insert(snippets).values([
        {
          slug: "rb7x2k",
          title: "token_bucket.rb",
          language: "ruby",
          author: "Илья",
          ttlLabel: "7d",
          isUnlisted: false,
          burnAfterRead: false,
          burned: false,
          views: 18,
          createdAt: new Date(now - 35 * 60 * 1000),
          expiresAt: new Date(now + 7 * 24 * 3600 * 1000),
          content: `# Потокобезопасный ограничитель частоты запросов (Token Bucket)
class RateLimiter
  def initialize(limit:, period:)
    @limit = limit
    @period = period.to_f
    @allowance = limit.to_f
    @last_check = Process.clock_gettime(Process::CLOCK_MONOTONIC)
    @lock = Mutex.new
  end

  def allow?
    @lock.synchronize do
      current = Process.clock_gettime(Process::CLOCK_MONOTONIC)
      elapsed = current - @last_check
      @last_check = current
      @allowance = [@limit.to_f, @allowance + elapsed * (@limit / @period)].min

      return false if @allowance < 1.0

      @allowance -= 1.0
      true
    end
  end
end`,
        },
        {
          slug: "py9m4q",
          title: "cache_ttl.py",
          language: "python",
          author: "Алина",
          ttlLabel: "7d",
          isUnlisted: false,
          burnAfterRead: false,
          burned: false,
          views: 11,
          createdAt: new Date(now - 14 * 60 * 1000),
          expiresAt: new Date(now + 7 * 24 * 3600 * 1000),
          content: `import time
from collections import OrderedDict
from typing import Generic, Optional, TypeVar

K = TypeVar("K")
V = TypeVar("V")

class TTLCache(Generic[K, V]):
    def __init__(self, maxsize: int = 256, ttl_seconds: float = 60.0):
        self.maxsize = maxsize
        self.ttl = ttl_seconds
        self._store: OrderedDict[K, tuple[V, float]] = OrderedDict()

    def get(self, key: K) -> Optional[V]:
        item = self._store.get(key)
        if not item:
            return None
        value, expires_at = item
        if time.monotonic() > expires_at:
            del self._store[key]
            return None
        self._store.move_to_end(key)
        return value

    def set(self, key: K, value: V) -> None:
        self._store[key] = (value, time.monotonic() + self.ttl)
        self._store.move_to_end(key)
        if len(self._store) > self.maxsize:
            self._store.popitem(last=False)`,
        },
        {
          slug: "sq4n8v",
          title: "top_languages.sql",
          language: "sql",
          author: "Дмитрий",
          ttlLabel: "7d",
          isUnlisted: false,
          burnAfterRead: false,
          burned: false,
          views: 7,
          createdAt: new Date(now - 4 * 60 * 1000),
          expiresAt: new Date(now + 7 * 24 * 3600 * 1000),
          content: `WITH active_snips AS (
  SELECT
    language,
    views,
    OCTET_LENGTH(content) AS bytes_size
  FROM snippets
  WHERE expires_at > NOW()
    AND burned = FALSE
)
SELECT
  language,
  COUNT(*) AS snippets_total,
  SUM(views) AS total_views,
  ROUND(AVG(bytes_size)) AS avg_bytes
FROM active_snips
GROUP BY language
ORDER BY snippets_total DESC, total_views DESC;`,
        },
      ]);
    }
    seedChecked = true;
  } catch (err) {
    console.error("Failed to check/seed snippets:", err);
  }
}

export async function getRecentPublicSnippets(limit = 6): Promise<Snippet[]> {
  await ensureSeeded();
  const now = new Date();

  return db
    .select()
    .from(snippets)
    .where(
      and(
        eq(snippets.isUnlisted, false),
        eq(snippets.burnAfterRead, false),
        eq(snippets.burned, false),
        gt(snippets.expiresAt, now)
      )
    )
    .orderBy(desc(snippets.createdAt))
    .limit(limit);
}
