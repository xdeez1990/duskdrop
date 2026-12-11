"use client";

import { BarChart3, FileCode2, FolderOpen, History, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { DuskdropLogo } from "./DuskdropLogo";
import { SinatraTemplatesModal } from "./SinatraTemplatesModal";

export function Header() {
  const [templatesOpen, setTemplatesOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#090b10]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            className="group flex items-center gap-3 text-[#e6edf3] transition hover:opacity-95"
          >
            <div className="relative transition-transform duration-200 group-hover:scale-105">
              <DuskdropLogo
                size={36}
                className="drop-shadow-[0_0_14px_rgba(251,146,60,0.3)]"
              />
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="text-lg font-bold tracking-tight text-white">
                Duskdrop
              </span>
              <span className="hidden border-l border-white/10 pl-2.5 text-xs font-medium text-[#8b949e] sm:inline">
                быстрый обмен кодом
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              href="/stats"
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-400/25 bg-blue-500/12 px-3 py-2 text-xs font-medium text-blue-300 transition hover:border-blue-400/40 hover:bg-blue-500/20 hover:text-blue-200"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Статистика</span>
              <span className="sm:hidden">Стат</span>
            </Link>

            <Link
              href="/my-snippets"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-[#c9d1d9] transition hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
              title="Мои сниппеты"
            >
              <History className="h-3.5 w-3.5 text-purple-400" />
              <span className="hidden sm:inline">Мои сниппеты</span>
              <span className="sm:hidden">Мои</span>
            </Link>

            <button
              type="button"
              onClick={() => setTemplatesOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-[#c9d1d9] transition hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
              title="Посмотреть и скопировать примеры кода для популярных языков"
            >
              <FileCode2 className="h-3.5 w-3.5 text-blue-400" />
              <span className="hidden sm:inline">Шаблоны</span>
              <span className="sm:hidden">Шаб</span>
            </button>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/25 bg-emerald-500/12 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:border-emerald-400/40 hover:bg-emerald-500/20 hover:text-emerald-200"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Новый сниппет</span>
            </Link>
          </div>
        </div>
      </header>

      <SinatraTemplatesModal
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
      />
    </>
  );
}
