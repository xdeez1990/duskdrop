import { db } from "@/db";
import { snippets, type Snippet } from "@/db/schema";
import { and, desc, eq, gt, sql, count, sum, avg } from "drizzle-orm";
import { LANGUAGE_MAP, TTL_SECONDS_MAP, type LanguageStats, type UserStats, type DailyActivity } from "./constants";

let seedChecked = false;

export async function getLanguageStats(): Promise<LanguageStats[]> {
  try {
    const result = await db
      .select({
        language: snippets.language,
        count: count(),
        totalViews: sum(snippets.views),
        avgSize: avg(sql<number>`LENGTH(content)`)
      })
      .from(snippets)
      .where(sql`expires_at > strftime('%s', 'now') AND burned = false`)
      .groupBy(snippets.language)
      .orderBy(desc(sql`count`))
      .limit(10);
    
    return result.map(row => ({
      language: row.language,
      count: Number(row.count),
      totalViews: Number(row.totalViews || 0),
      avgSize: Number(row.avgSize || 0)
    }));
  } catch (err) {
    console.error("Failed to get language stats:", err);
    return [];
  }
}

export async function getUserStats(limit: number = 10): Promise<UserStats[]> {
  try {
    const result = await db
      .select({
        author: snippets.author,
        snippetCount: count(),
        totalViews: sum(snippets.views),
        mostPopularLanguage: sql<string>`language`
      })
      .from(snippets)
      .where(sql`expires_at > strftime('%s', 'now') AND burned = false`)
      .groupBy(snippets.author)
      .orderBy(desc(sql`snippetCount`))
      .limit(limit);
    
    return result.map(row => ({
      author: row.author || "Anonymous",
      snippetCount: Number(row.snippetCount),
      totalViews: Number(row.totalViews || 0),
      mostPopularLanguage: row.mostPopularLanguage
    }));
  } catch (err) {
    console.error("Failed to get user stats:", err);
    return [];
  }
}

export async function getDailyActivity(days: number = 30): Promise<DailyActivity[]> {
  try {
    const result = await db
      .select({
        date: sql<string>`strftime('%Y-%m-%d', created_at, 'unixepoch')`,
        snippetsCreated: count(),
        views: sum(snippets.views)
      })
      .from(snippets)
      .where(sql`created_at >= strftime('%s', 'now', '-${days} days')`)
      .groupBy(sql`strftime('%Y-%m-%d', created_at, 'unixepoch')`)
      .orderBy(sql`date`)
      .limit(days);
    
    return result.map(row => ({
      date: row.date,
      snippetsCreated: Number(row.snippetsCreated),
      views: Number(row.views || 0)
    }));
  } catch (err) {
    console.error("Failed to get daily activity:", err);
    return [];
  }
}

export async function getTopViewedSnippets(limit: number = 10): Promise<Array<{
  id: number;
  slug: string;
  title: string | null;
  language: string;
  views: number;
  createdAt: string;
}>> {
  try {
    const result = await db
      .select({
        id: snippets.id,
        slug: snippets.slug,
        title: snippets.title,
        language: snippets.language,
        views: snippets.views,
        createdAt: sql<string>`strftime('%Y-%m-%d %H:%M:%S', created_at, 'unixepoch')`
      })
      .from(snippets)
      .where(sql`expires_at > strftime('%s', 'now') AND burned = false`)
      .orderBy(desc(snippets.views))
      .limit(limit);
    
    return result;
  } catch (err) {
    console.error("Failed to get top viewed snippets:", err);
    return [];
  }
}

export async function getRecentPublicSnippets(limit: number = 8): Promise<Array<{
  slug: string;
  title: string | null;
  language: string;
  author: string | null;
  views: number;
  createdAt: number;
  expiresAt: number;
  content: string;
}>> {
  try {
    const result = await db
      .select({
        slug: snippets.slug,
        title: snippets.title,
        language: snippets.language,
        author: snippets.author,
        views: snippets.views,
        createdAt: snippets.createdAt,
        expiresAt: snippets.expiresAt,
        content: snippets.content
      })
      .from(snippets)
      .where(sql`expires_at > strftime('%s', 'now') AND burned = false AND is_unlisted = false`)
      .orderBy(desc(snippets.createdAt))
      .limit(limit);
    
    return result.map(item => ({
      ...item,
      createdAt: Math.floor(Number(item.createdAt) / 1000),
      expiresAt: Math.floor(Number(item.expiresAt) / 1000)
    }));
  } catch (err) {
    console.error("Failed to get recent snippets:", err);
    return [];
  }
}
export async function ensureSeeded(): Promise<void> {
  if (seedChecked) return;

  try {
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(snippets);

    if (count === 0) {
      const now = Date.now();
      const nowInSeconds = Math.floor(now / 1000);
      const oneWeekInSeconds = 7 * 24 * 3600;
      
      await db.insert(snippets).values([
        {
          slug: "rb7x2k",
          title: "token_bucket.rb",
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
          language: "ruby",
          author: "Илья",
          ttlLabel: "7d",
          isUnlisted: false,
          burnAfterRead: false,
          burned: false,
          views: 18,
          createdAt: Math.floor(now / 1000),
          expiresAt: Math.floor((now + oneWeekInSeconds * 1000) / 1000),
        },
        {
          slug: "py9m4q",
          title: "cache_ttl.py",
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
          language: "python",
          author: "Алина",
          ttlLabel: "7d",
          isUnlisted: false,
          burnAfterRead: false,
          burned: false,
          views: 11,
          createdAt: Math.floor((now - 14 * 60 * 1000) / 1000),
          expiresAt: Math.floor((now + oneWeekInSeconds * 1000) / 1000),
        },
        {
          slug: "sq4n8v",
          title: "top_languages.sql",
          content: `WITH active_snips AS (
  SELECT
    language,
    views,
    LENGTH(content) AS bytes_size
  FROM snippets
  WHERE expires_at > strftime('%s', 'now')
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
          language: "sql",
          author: "Дмитрий",
          ttlLabel: "7d",
          isUnlisted: false,
          burnAfterRead: false,
          burned: false,
          views: 7,
          createdAt: Math.floor((now - 4 * 60 * 1000) / 1000),
          expiresAt: Math.floor((now + oneWeekInSeconds * 1000) / 1000),
        },
      ]);
    }
    seedChecked = true;
  } catch (err) {
    console.error("Failed to check/seed snippets:", err);
  }
}