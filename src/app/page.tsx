import { RecentSnippets } from "@/components/RecentSnippets";
import { SnippetCreator } from "@/components/SnippetCreator";
import { db } from "@/db";
import { snippets } from "@/db/schema";
import { getLanguageConfig } from "@/lib/constants";
import { getRecentPublicSnippets } from "@/lib/seed";
import { eq } from "drizzle-orm";
import { GitFork, Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{ fork?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const { fork } = await searchParams;

  let forkContent = "";
  let forkLanguage = "ruby";
  let forkTitle = "";
  let forkedFromSlug: string | null = null;

  if (fork) {
    const [source] = await db
      .select()
      .from(snippets)
      .where(eq(snippets.slug, fork))
      .limit(1);

    if (
      source &&
      !source.burnAfterRead &&
      !source.burned &&
      source.expiresAt > Date.now() / 1000
    ) {
      forkContent = source.content;
      forkLanguage = source.language;
      const ext = getLanguageConfig(source.language).ext;
      forkTitle = source.title
        ? `fork-${source.title}`
        : `fork-${source.slug}.${ext}`;
      forkedFromSlug = source.slug;
    }
  }

  const recentItems = await getRecentPublicSnippets(6);

  return (
    <div>
      {/* Hero Header */}
      <div className="mb-6 flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/25 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
            <Sparkles className="h-3.5 w-3.5" />
            14 языков · Нумерация строк · Автоудаление по таймеру
          </span>
          {forkedFromSlug && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/30 bg-purple-500/12 px-3 py-1 text-xs font-medium text-purple-300">
              <GitFork className="h-3.5 w-3.5" />
              Форк сниппета /{forkedFromSlug}
            </span>
          )}
        </div>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Поделитесь кодом за пару секунд
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[#8b949e] sm:text-[15px]">
          Вставьте код, выберите язык и срок жизни — получите короткую ссылку с
          подсветкой синтаксиса, выделением строк и мгновенным копированием.
        </p>
      </div>

      {/* Main IDE Snippet Editor */}
      <SnippetCreator
        key={forkedFromSlug ?? "fresh"}
        initialContent={forkContent}
        initialLanguage={forkLanguage}
        initialTitle={forkTitle}
      />

      {/* Recent Public Snippets Feed */}
      <RecentSnippets items={recentItems.map(item => ({
        ...item,
        createdAt: new Date(item.createdAt * 1000),
        expiresAt: new Date(item.expiresAt * 1000)
      }))} />
    </div>
  );
}
