"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2, Copy, ExternalLink } from "lucide-react";

interface SnippetMetadata {
  slug: string;
  title: string;
  language: string;
  createdAt: number;
  expiresAt: number;
  url: string;
  deleteToken: string;
}

export default function MySnippetsPage() {
  const [snippets, setSnippets] = useState<SnippetMetadata[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSnippets();
  }, []);

  const loadSnippets = () => {
    try {
      const stored = localStorage.getItem("duskdrop_my_snippets");
      if (stored) {
        const parsed = JSON.parse(stored);
        setSnippets(parsed);
      }
    } catch (error) {
      console.error("Error loading snippets:", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteSnippet = (slug: string, deleteToken: string) => {
    if (!confirm("Вы уверены, что хотите удалить этот сниппет?")) {
      return;
    }

    try {
      // Try to delete from server
      fetch(`/api/snippets/${slug}/delete?token=${deleteToken}`, {
        method: "POST",
      }).catch(() => {
        // If server fails, just remove from localStorage
        console.warn("Server deletion failed, removing from localStorage");
      });

      // Remove from localStorage
      const updated = snippets.filter(s => s.slug !== slug);
      setSnippets(updated);
      localStorage.setItem("duskdrop_my_snippets", JSON.stringify(updated));
    } catch (error) {
      console.error("Error deleting snippet:", error);
    }
  };

  const copyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      alert("Ссылка скопирована!");
    } catch (error) {
      alert("Не удалось скопировать ссылку");
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="text-center text-[#8b949e]">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Мои сниппеты</h1>
        <p className="mt-2 text-[#8b949e]">
          Здесь отображаются ваши недавние сниппеты. Сниппеты автоматически удаляются из списка после истечения срока жизни.
        </p>
      </div>

      {snippets.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#0f131a] p-8 text-center">
          <div className="text-[#8b949e]">
            <p className="mb-4">У вас пока нет сниппетов</p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500"
            >
              Создать первый сниппет
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {snippets.map((snippet) => {
            const now = Date.now() / 1000;
            const isExpired = snippet.expiresAt < now;
            
            return (
              <div
                key={snippet.slug}
                className={`rounded-2xl border p-4 ${
                  isExpired
                    ? "border-rose-500/30 bg-rose-500/10 opacity-60"
                    : "border-white/[0.08] bg-[#0f131a]"
                }`}
              >
                <div className="mb-3">
                  <h3 className="font-medium text-white truncate">
                    {snippet.title || snippet.slug}
                  </h3>
                  <p className="text-xs text-[#8b949e]">
                    {snippet.language} • Создан {new Date(snippet.createdAt * 1000).toLocaleDateString()}
                  </p>
                </div>

                <div className="mb-4 flex items-center justify-between text-xs text-[#8b949e]">
                  <span>
                    {isExpired ? "Истёк" : `Истекает ${new Date(snippet.expiresAt * 1000).toLocaleDateString()}`}
                  </span>
                  <span>{snippet.slug}</span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => copyLink(snippet.url)}
                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs font-medium text-[#c9d1d9] transition hover:bg-white/[0.08] hover:text-white"
                  >
                    <Copy className="h-3 w-3" />
                    Копировать
                  </button>
                  
                  <Link
                    href={snippet.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs font-medium text-[#c9d1d9] transition hover:bg-white/[0.08] hover:text-white"
                  >
                    <ExternalLink className="h-3 w-3" />
                    Открыть
                  </Link>

                  <button
                    onClick={() => deleteSnippet(snippet.slug, snippet.deleteToken)}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/25"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}