"use client";

import { useMemo } from "react";
import { getLanguageConfig } from "@/lib/constants";
import { formatRemainingTime, pluralizeRu } from "@/lib/format";
import { highlightCodeToLines } from "@/lib/highlight";
import { ArrowUpRight, Clock, Eye, Terminal, User } from "lucide-react";
import Link from "next/link";

export interface RecentSnippetItem {
  slug: string;
  title: string | null;
  language: string;
  author: string | null;
  views: number;
  createdAt: Date | string;
  expiresAt: Date | string;
  content: string;
}

interface RecentSnippetsProps {
  items: RecentSnippetItem[];
}

export function RecentSnippets({ items }: RecentSnippetsProps) {
  if (items.length === 0) return null;

  const nowMs = useMemo(() => Date.now(), []);

  return (
    <section className="mt-12" data-syntax-theme="monokai">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#8b949e]">
            <Terminal className="h-3.5 w-3.5" />
          </div>
          <h2 className="text-sm font-semibold tracking-tight text-[#e6edf3]">
            Недавние публичные сниппеты
          </h2>
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium tabular-nums text-[#8b949e]">
            {items.length}
          </span>
        </div>
        <span className="text-xs text-[#6e7681]">
          Живая лента активных ссылок
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {items.map((item) => {
          const lang = getLanguageConfig(item.language);
          const remaining = formatRemainingTime(item.expiresAt, nowMs);
          const totalLines = item.content.split("\n").length;
          const previewSnippet = item.content
            .split("\n")
            .slice(0, 4)
            .join("\n");
          const highlighted = highlightCodeToLines(
            previewSnippet,
            item.language
          );

          return (
            <Link
              key={item.slug}
              href={`/${item.slug}`}
              className="group flex flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08] bg-[#0f131a]/90 transition duration-150 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-[0_16px_36px_-12px_rgba(0,0,0,0.75)]"
            >
              {/* Card Header */}
              <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] bg-[#151b24]/80 px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: lang.dotColor }}
                  />
                  <span className="truncate font-mono-code text-xs font-medium text-[#e6edf3] group-hover:text-blue-300">
                    {item.title || `duskdrop-${item.slug}.${lang.ext}`}
                  </span>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#6e7681] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-400" />
              </div>

              {/* Mini Syntax-Highlighted Preview */}
              <div className="syntax-surface flex-1 overflow-hidden px-3.5 py-2.5">
                <div className="font-mono-code text-[11.5px] leading-[1.55]">
                  {highlighted.map((lineHtml, idx) => (
                    <div
                      key={idx}
                      className="syntax-content truncate"
                      dangerouslySetInnerHTML={{
                        __html: lineHtml || " ",
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Card Meta Footer */}
              <div className="flex items-center justify-between gap-2 border-t border-white/[0.05] bg-[#121720] px-3.5 py-2 text-[11px] text-[#8b949e] tabular-nums">
                <div className="flex items-center gap-2.5 truncate">
                  <span
                    className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase"
                    style={{
                      backgroundColor: lang.badgeBg,
                      color: lang.badgeText,
                    }}
                  >
                    {lang.label}
                  </span>
                  {item.author && (
                    <span className="inline-flex items-center gap-1 truncate">
                      <User className="h-3 w-3 text-[#6e7681]" />
                      {item.author}
                    </span>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <span>
                    {totalLines} {pluralizeRu(totalLines, ["стр.", "стр.", "стр."])}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3 w-3 text-[#6e7681]" />
                    {item.views}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#6e7681]">
                    <Clock className="h-3 w-3" />
                    {remaining.text}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
