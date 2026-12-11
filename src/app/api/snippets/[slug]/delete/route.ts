import { db } from "@/db";
import { snippets } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const { searchParams } = new URL(request.url);
  const deleteToken = searchParams.get("token");

  if (!deleteToken) {
    return NextResponse.json(
      { ok: false, error: "Токен удаления отсутствует" },
      { status: 400 }
    );
  }

  const [item] = await db
    .select()
    .from(snippets)
    .where(eq(snippets.slug, slug))
    .limit(1);

  if (!item) {
    return NextResponse.json(
      { ok: false, error: "Сниппет не найден" },
      { status: 404 }
    );
  }

  if (item.deleteToken !== deleteToken) {
    return NextResponse.json(
      { ok: false, error: "Неверный токен удаления" },
      { status: 403 }
    );
  }

  await db.delete(snippets).where(eq(snippets.slug, slug));

  return NextResponse.json({
    ok: true,
    message: "Сниппет удален",
  });
}