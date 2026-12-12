import { db } from "@/db";
import { snippets } from "@/db/schema";
import { highlightCodeToLines } from "@/lib/highlight";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(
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
      { ok: false, error: "Такой ссылки нет или она уже была уничтожена." },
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

  // Delete immediately so subsequent requests cannot read it again
  await db.delete(snippets).where(eq(snippets.slug, slug));

  const highlightedLines = highlightCodeToLines(item.content, item.language);

  return NextResponse.json({
    ok: true,
    content: item.content,
    highlightedLines,
  });
}
