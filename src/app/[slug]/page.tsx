import { SnippetViewer } from "@/components/SnippetViewer";
import { db } from "@/db";
import { snippets } from "@/db/schema";
import { getLanguageConfig } from "@/lib/constants";
import { highlightCodeToLines } from "@/lib/highlight";
import { ensureSeeded } from "@/lib/seed";
import { eq, sql } from "drizzle-orm";
import { ArrowLeft, Clock, FileQuestion, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface SnippetPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ created?: string; burn?: string }>;
}

export async function generateMetadata({
  params,
}: SnippetPageProps): Promise<Metadata> {
  const { slug } = await params;
  await ensureSeeded();

  const [item] = await db
    .select({
      title: snippets.title,
      language: snippets.language,
      expiresAt: snippets.expiresAt,
      burned: snippets.burned,
    })
    .from(snippets)
    .where(eq(snippets.slug, slug))
    .limit(1);

  if (!item || item.burned || (item.expiresAt as unknown as number) < Date.now() / 1000) {
    return {
      title: "Ссылка недоступна — Duskdrop",
    };
  }

  const lang = getLanguageConfig(item.language);
  const name = item.title || `snip-${slug}.${lang.ext}`;
  return {
    title: `${name} (${lang.label}) — Duskdrop`,
  };
}

export default async function SnippetShowPage({
  params,
  searchParams,
}: SnippetPageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const justCreated = sp.created === "1";
  const now = Date.now() / 1000;

  await ensureSeeded();

  const [item] = await db
    .select()
    .from(snippets)
    .where(eq(snippets.slug, slug))
    .limit(1);

  if (!item) {
    return (
      <div className="mx-auto my-12 max-w-lg rounded-2xl border border-white/[0.08] bg-[#0f131a] p-8 text-center shadow-[0_24px_64px_-16px_rgba(0,0,0,0.75)]">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-[#8b949e]">
          <FileQuestion className="h-7 w-7" />
        </div>
        <span className="inline-block rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono-code text-xs text-[#8b949e]">
          Ошибка 404
        </span>
        <h1 className="mt-3 text-xl font-bold text-white">Такой ссылки нет</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#8b949e]">
          Возможно, ссылка была одноразовой и уже прочитана, срок её хранения
          завершился или в адресе допущена опечатка.
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-gradient-to-b from-[#3fb950] to-[#2ea043] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(46,160,67,0.35)] transition hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            Создать новый сниппет
          </Link>
        </div>
      </div>
    );
  }

  // Check expiration
  if ((item.expiresAt as unknown as number) < now || item.burned) {
    await db.delete(snippets).where(eq(snippets.slug, slug));

    return (
      <div className="mx-auto my-12 max-w-lg rounded-2xl border border-rose-500/25 bg-gradient-to-b from-rose-500/[0.07] to-[#0f131a] p-8 text-center shadow-[0_24px_64px_-16px_rgba(0,0,0,0.75)]">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/15 text-rose-400">
          <Clock className="h-7 w-7" />
        </div>
        <span className="inline-block rounded-full border border-rose-500/30 bg-rose-500/12 px-2.5 py-0.5 font-mono-code text-xs text-rose-300">
          Код 410 · Gone
        </span>
        <h1 className="mt-3 text-xl font-bold text-white">
          Срок жизни ссылки истёк
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#8b949e]">
          Время хранения этого фрагмента кода завершилось, и он был
          автоматически удалён из базы данных.
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-gradient-to-b from-[#3fb950] to-[#2ea043] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(46,160,67,0.35)] transition hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            Вставить новый код
          </Link>
        </div>
      </div>
    );
  }

  // Handle Burn-After-Read without exposing content on initial SSR
  if (item.burnAfterRead) {
    return (
      <div className="space-y-4">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8b949e] transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            На главную
          </Link>
        </div>

        <SnippetViewer
          slug={item.slug}
          title={item.title}
          language={item.language}
          author={item.author}
          views={item.views}
          createdAtIso={new Date(item.createdAt).toISOString()}
          expiresAtIso={new Date(item.expiresAt).toISOString()}
          burnAfterRead={true}
          justCreated={justCreated}
          initialContent={null}
          initialHighlightedLines={[]}
        />
      </div>
    );
  }

  // Increment view count for regular snippets
  const [updated] = await db
    .update(snippets)
    .set({ views: sql`${snippets.views} + 1` })
    .where(eq(snippets.slug, slug))
    .returning({ views: snippets.views });

  const highlightedLines = highlightCodeToLines(item.content, item.language);

  return (
    <div className="space-y-4">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8b949e] transition hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          На главную
        </Link>
      </div>

      <SnippetViewer
        slug={item.slug}
        title={item.title}
        language={item.language}
        author={item.author}
        views={updated?.views ?? item.views + 1}
        createdAtIso={new Date(item.createdAt).toISOString()}
        expiresAtIso={new Date(item.expiresAt).toISOString()}
        burnAfterRead={false}
        justCreated={justCreated}
        initialContent={item.content}
        initialHighlightedLines={highlightedLines}
      />
    </div>
  );
}
