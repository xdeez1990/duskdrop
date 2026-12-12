// src/app/page.tsx
import { SnippetCreator } from "@/components/SnippetCreator";
import { ensureSeeded } from "@/lib/seed";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Duskdrop — Быстрый обмен фрагментами кода",
  description:
    "Мгновенный обмен кодом с подсветкой синтаксиса, автоудалением и защитой паролем.",
};

interface HomePageProps {
  searchParams: Promise<{
    code?: string;
    lang?: string;
    title?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  await ensureSeeded();
  const sp = await searchParams;

  return (
    <div className="space-y-6">
      <SnippetCreator
        initialContent={sp.code ?? ""}
        initialLanguage={sp.lang ?? "typescript"}
        initialTitle={sp.title ?? ""}
      />
    </div>
  );
}
