import { db } from "@/db";
import { snippets } from "@/db/schema";
import { LANGUAGE_MAP, TTL_SECONDS_MAP } from "@/lib/constants";
import { generateSlug } from "@/lib/format";
import { getRecentPublicSnippets } from "@/lib/seed";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await getRecentPublicSnippets(8);
    return NextResponse.json({
      ok: true,
      snippets: items.map((s) => ({
        slug: s.slug,
        title: s.title,
        language: s.language,
        author: s.author,
        views: s.views,
        createdAt: s.createdAt,
        expiresAt: s.expiresAt,
        preview: s.content.split("\n").slice(0, 4).join("\n"),
        lineCount: s.content.split("\n").length,
      })),
    });
  } catch (err) {
    console.error("GET /api/snippets error:", err);
    return NextResponse.json(
      { ok: false, error: "Не удалось загрузить список сниппетов" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") || "";
    let content = "";
    let language = "plaintext";
    let ttl = "1d";
    let author = "";
    let title = "";
    let isUnlisted = false;
    let burnAfterRead = false;
    let password = "";

    if (contentType.includes("application/json")) {
      const body = await (request.json() as { content?: string; language?: string; ttl?: string; author?: string; title?: string; isUnlisted?: boolean; burnAfterRead?: boolean; password?: string; });
      content = String(body.content ?? "");
      language = String(body.language ?? "plaintext").toLowerCase();
      ttl = String(body.ttl ?? "1d");
      author = String(body.author ?? "").trim();
      title = String(body.title ?? "").trim();
      isUnlisted = Boolean(body.isUnlisted);
      burnAfterRead = Boolean(body.burnAfterRead);
      password = String(body.password ?? "").trim();
    } else {
      const formData = await request.formData();
      content = String(formData.get("content") ?? "");
      language = String(formData.get("language") ?? "plaintext").toLowerCase();
      ttl = String(formData.get("ttl") ?? "1d");
      author = String(formData.get("author") ?? "").trim();
      title = String(formData.get("title") ?? "").trim();
      isUnlisted = formData.get("isUnlisted") === "true";
      burnAfterRead = formData.get("burnAfterRead") === "true";
      password = String(formData.get("password") ?? "").trim();
    }

    if (!content.trim()) {
      return NextResponse.json(
        { ok: false, error: "Код пустой — вставьте что-нибудь." },
        { status: 400 }
      );
    }

    if (content.length > 250_000) {
      return NextResponse.json(
        { ok: false, error: "Размер кода превышает лимит 250 КБ." },
        { status: 400 }
      );
    }

    const validLanguage = LANGUAGE_MAP[language] ? language : "plaintext";
    const ttlSeconds = TTL_SECONDS_MAP[ttl] ?? TTL_SECONDS_MAP["1d"];
    const validTtl = TTL_SECONDS_MAP[ttl] ? ttl : "1d";

    let slug = generateSlug(6);
    for (let attempt = 0; attempt < 5; attempt++) {
      const existing = await db
        .select({ id: snippets.id })
        .from(snippets)
        .where(eq(snippets.slug, slug))
        .limit(1);
      if (existing.length === 0) break;
      slug = generateSlug(7);
    }

    // Generate delete token for author
    const deleteToken = crypto.randomUUID();

    const now = Date.now();
    const expiresAtTimestamp = ttl === "on_read" ? Math.floor(now / 1000) + 24 * 60 * 60 : Math.floor(now / 1000) + ttlSeconds;

    const [inserted] = await db
      .insert(snippets)
      .values({
        slug: slug,
        title: title ? title.slice(0, 80) : null,
        content: content.replace(/\r\n/g, "\n"),
        language: validLanguage,
        author: author ? author.slice(0, 60) : null,
        ttlLabel: validTtl,
        isUnlisted: burnAfterRead ? true : isUnlisted,
        burnAfterRead,
        burned: false,
        password: password ? password.slice(0, 100) : null,
        deleteToken,
        views: 0,
        createdAt: Math.floor(now / 1000),
        expiresAt: expiresAtTimestamp ? expiresAtTimestamp : Math.floor(now / 1000) + ttlSeconds,
      })
      .returning();

    return NextResponse.json(
      {
        ok: true,
        slug: inserted.slug,
        url: `/${inserted.slug}`,
        burnAfterRead: inserted.burnAfterRead,
        deleteToken: deleteToken,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/snippets error:", err);
    return NextResponse.json(
      { ok: false, error: "Ошибка сохранения сниппета" },
      { status: 500 }
    );
  }
}
