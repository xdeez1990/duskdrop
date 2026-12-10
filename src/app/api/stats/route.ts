import { db } from "@/db";
import { snippets } from "@/db/schema";
import { getLanguageStats, getUserStats, getDailyActivity, getTopViewedSnippets } from "@/lib/seed";
import { sql, count, sum, avg } from "drizzle-orm";

export const dynamic = "force-dynamic";

async function fetchAllStats() {
  const [languageStats, userStats, dailyActivity, topSnippets] = await Promise.all([
    getLanguageStats(),
    getUserStats(10),
    getDailyActivity(30),
    getTopViewedSnippets(10)
  ]);

  const totalStats = await db
    .select({
      totalSnippets: count(),
      totalViews: sum(snippets.views),
      totalUsers: sql<number>`COUNT(DISTINCT author)`,
      avgSnippetSize: avg(sql<number>`length(content)`)
    })
    .from(snippets)
    .where(sql`${snippets.expiresAt} > strftime('%s', 'now')`);

  const now = Date.now() / 1000;
  const activeSnippets = await db
    .select({ count: count() })
    .from(snippets)
    .where(
      sql`${snippets.expiresAt} > ${now} AND burned = false`
    );

  return {
    overview: {
      totalSnippets: Number(totalStats[0]?.totalSnippets || 0),
      totalViews: Number(totalStats[0]?.totalViews || 0),
      totalUsers: Number(totalStats[0]?.totalUsers || 0),
      activeSnippets: Number(activeSnippets[0]?.count || 0),
      avgSnippetSize: Number(totalStats[0]?.avgSnippetSize || 0)
    },
    languages: languageStats,
    users: userStats,
    activity: dailyActivity,
    topViewed: topSnippets
  };
}

export async function GET() {
  try {
    const stats = await fetchAllStats();
    
    return Response.json({
      ok: true,
      data: stats
    });
  } catch (err) {
    console.error("GET /api/stats error:", err);
    return Response.json(
      { ok: false, error: "Не удалось загрузить статистику" },
      { status: 500 }
    );
  }
}