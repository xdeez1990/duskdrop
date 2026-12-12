import { db } from "@/db";
import { snippets } from "@/db/schema";
import { and, desc, eq, gt, sql } from "drizzle-orm";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  let slug = "";
  try {
    const { slug: slugParam } = await params;
    slug = slugParam;
    
    const [snippet] = await db
      .select({
        id: snippets.id,
        slug: snippets.slug,
        title: snippets.title,
        content: snippets.content,
        language: snippets.language,
        author: snippets.author,
        ttlLabel: snippets.ttlLabel,
        isUnlisted: snippets.isUnlisted,
        burnAfterRead: snippets.burnAfterRead,
        burned: snippets.burned,
        views: snippets.views,
        createdAt: snippets.createdAt,
        expiresAt: snippets.expiresAt,
      })
      .from(snippets)
      .where(eq(snippets.slug, slug))
      .limit(1);

    if (!snippet) {
      return NextResponse.json(
        { ok: false, error: "Сниппет не найден" },
        { status: 404 }
      );
    }

    // Check if snippet is expired
    const now = Date.now() / 1000;
    if ((snippet.expiresAt as unknown as number) <= now) {
      return NextResponse.json(
        { ok: false, error: "Срок жизни ссылки истёк" },
        { status: 410 }
      );
    }

    // Increment views (only if not burned)
    if (!snippet.burned) {
      await db
        .update(snippets)
        .set({ views: snippet.views + 1 })
        .where(eq(snippets.id, snippet.id));
    }

    return NextResponse.json({
      ok: true,
      data: {
        id: snippet.id,
        slug: snippet.slug,
        title: snippet.title,
        content: snippet.content,
        language: snippet.language,
        author: snippet.author,
        ttlLabel: snippet.ttlLabel,
        isUnlisted: snippet.isUnlisted,
        burnAfterRead: snippet.burnAfterRead,
        burned: snippet.burned,
        views: snippet.views + 1,
        createdAt: snippet.createdAt,
        expiresAt: snippet.expiresAt,
      },
    });
  } catch (err) {
    console.error(`GET /api/${slug} error:`, err);
    return NextResponse.json(
      { ok: false, error: "Не удалось загрузить сниппет" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  let slug = "";
  try {
    const { slug: slugParam } = await params;
    slug = slugParam;
    
    // Only allow deletion if snippet is burned
    const [existing] = await db
      .select({ burned: snippets.burned })
      .from(snippets)
      .where(eq(snippets.slug, slug))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Сниппет не найден" },
        { status: 404 }
      );
    }

    if (!existing.burned) {
      return NextResponse.json(
        { ok: false, error: "Сниппет ещё не был прочитан" },
        { status: 403 }
      );
    }

    // Delete the snippet
    await db.delete(snippets).where(eq(snippets.slug, slug));

    return NextResponse.json({
      ok: true,
      message: "Сниппет удалён",
    });
  } catch (err) {
    console.error(`DELETE /api/${slug} error:`, err);
    return NextResponse.json(
      { ok: false, error: "Ошибка удаления" },
      { status: 500 }
    );
  }
}