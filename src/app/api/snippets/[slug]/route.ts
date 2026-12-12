import { db } from "@/db";
import { snippets } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const [item] = await db
    .select()
    .from(snippets)
    .where(eq(snippets.slug, slug))
    .limit(1);

  if (!item) {
    return NextResponse.json(
      { ok: false, error: "Такой ссылки нет." },
      { status: 404 }
    );
  }

  if ((item.expiresAt as unknown as number) * 1000 < Date.now() || item.burned) {
    await db.delete(snippets).where(eq(snippets.slug, slug));
    return NextResponse.json(
      { ok: false, error: "Срок жизни ссылки истёк." },
      { status: 410 }
    );
  }

  if (item.burnAfterRead) {
    return NextResponse.json({
      ok: true,
      requiresReveal: true,
      snippet: {
        slug: item.slug,
        title: item.title,
        language: item.language,
        author: item.author,
        createdAt: item.createdAt,
        expiresAt: item.expiresAt,
        burnAfterRead: true,
      },
    });
  }

  return NextResponse.json({
    ok: true,
    requiresReveal: false,
    snippet: {
      slug: item.slug,
      title: item.title,
      content: item.content,
      language: item.language,
      author: item.author,
      views: item.views,
      createdAt: item.createdAt,
      expiresAt: item.expiresAt,
      burnAfterRead: false,
    },
  });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const { searchParams } = new URL(request.url);
  const password = searchParams.get("password");

  const [item] = await db
    .select()
    .from(snippets)
    .where(eq(snippets.slug, slug))
    .limit(1);

  if (!item) {
    return NextResponse.json(
      { ok: false, error: "Такой ссылки нет." },
      { status: 404 }
    );
  }

  if ((item.expiresAt as unknown as number) * 1000 < Date.now() || item.burned) {
    await db.delete(snippets).where(eq(snippets.slug, slug));
    return NextResponse.json(
      { ok: false, error: "Срок жизни ссылки истёк." },
      { status: 410 }
    );
  }

  // Check password if protected
  if (item.password) {
    if (!password || password !== item.password) {
      return NextResponse.json(
        { ok: false, error: "Неверный пароль" },
        { status: 401 }
      );
    }
  }

  if (item.burnAfterRead) {
    return NextResponse.json({
      ok: true,
      requiresReveal: true,
      snippet: {
        slug: item.slug,
        title: item.title,
        language: item.language,
        author: item.author,
        createdAt: item.createdAt,
        expiresAt: item.expiresAt,
        burnAfterRead: true,
      },
    });
  }

  return NextResponse.json({
    ok: true,
    requiresReveal: false,
    snippet: {
      slug: item.slug,
      title: item.title,
      content: item.content,
      language: item.language,
      author: item.author,
      views: item.views,
      createdAt: item.createdAt,
      expiresAt: item.expiresAt,
      burnAfterRead: false,
      deleteToken: item.deleteToken,
    },
  });
}
