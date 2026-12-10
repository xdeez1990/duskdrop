import { db } from "@/db";
import { snippets } from "@/db/schema";
import { and, desc, eq, gt, sql, count, sum } from "drizzle-orm";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  let username = "";
  try {
    const { username: usernameParam } = await params;
    username = usernameParam;
    
    // Get user stats
    const userStats = await db
      .select({
        author: snippets.author,
        snippetCount: count(),
        totalViews: sum(snippets.views),
        mostPopularLanguage: sql<string>`language`,
      })
      .from(snippets)
      .where(
        and(
          eq(snippets.author, username),
          gt(snippets.expiresAt, sql`strftime('%s', 'now')`),
          eq(snippets.burned, false)
        )
      )
      .groupBy(snippets.author)
      .limit(1);

    if (userStats.length === 0) {
      return NextResponse.json(
        { ok: false, error: "Пользователь не найден" },
        { status: 404 }
      );
    }

    const user = userStats[0];

    // Get user's snippets
    const userSnippets = await db
      .select({
        slug: snippets.slug,
        title: snippets.title,
        language: snippets.language,
        views: snippets.views,
        createdAt: snippets.createdAt,
        content: snippets.content,
      })
      .from(snippets)
      .where(
        and(
          eq(snippets.author, username),
          gt(snippets.expiresAt, sql`strftime('%s', 'now')`),
          eq(snippets.burned, false)
        )
      )
      .orderBy(desc(snippets.createdAt))
      .limit(20);

    return NextResponse.json({
      ok: true,
      data: {
        author: user.author,
        snippetCount: Number(user.snippetCount),
        totalViews: Number(user.totalViews || 0),
        mostPopularLanguage: user.mostPopularLanguage,
        snippets: userSnippets,
      },
    });
  } catch (err) {
    console.error(`GET /api/users/${username} error:`, err);
    return NextResponse.json(
      { ok: false, error: "Не удалось загрузить профиль пользователя" },
      { status: 500 }
    );
  }
}