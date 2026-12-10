import { db } from "@/db";
import { snippets } from "@/db/schema";
import { eq } from "drizzle-orm";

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
    return new Response("Такой ссылки нет.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  if (new Date(item.expiresAt).getTime() < Date.now() || item.burned) {
    await db.delete(snippets).where(eq(snippets.slug, slug));
    return new Response("Срок жизни ссылки истёк.", {
      status: 410,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  if (item.burnAfterRead) {
    return new Response(
      "Одноразовая ссылка доступна только через веб-интерфейс просмотра.",
      {
        status: 403,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      }
    );
  }

  return new Response(item.content, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
