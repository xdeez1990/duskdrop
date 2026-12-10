"use client";

import { highlightCodeToLines } from "@/lib/highlight";
import { SINATRA_TEMPLATES } from "@/lib/sinatra-templates";
import { Check, Copy, FileCode2, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface SinatraTemplatesModalProps {
  open: boolean;
  onClose: () => void;
}

export function SinatraTemplatesModal({
  open,
  onClose,
}: SinatraTemplatesModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const currentFile = SINATRA_TEMPLATES[activeIndex] ?? SINATRA_TEMPLATES[0];

  const highlightedLines = useMemo(() => {
    return highlightCodeToLines(currentFile.code, currentFile.language);
  }, [currentFile]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentFile.code);
      setCopiedPath(currentFile.path);
      setTimeout(() => setCopiedPath(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#0f131a] shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
        onClick={(e) => e.stopPropagation()}
        data-syntax-theme="monokai"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-[#151b24] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500/20 to-purple-500/20 text-rose-400 ring-1 ring-rose-500/30">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#e6edf3]">
                Обновлённые шаблоны для вашего Sinatra-проекта
              </h2>
              <p className="text-xs text-[#8b949e]">
                Готовые файлы{" "}
                <code className="font-mono-code text-[#c9d1d9]">
                  views/layout.erb
                </code>
                ,{" "}
                <code className="font-mono-code text-[#c9d1d9]">
                  views/new.erb
                </code>
                ,{" "}
                <code className="font-mono-code text-[#c9d1d9]">
                  views/show.erb
                </code>{" "}
                и{" "}
                <code className="font-mono-code text-[#c9d1d9]">app.rb</code> с
                новым дизайном
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#8b949e] transition hover:bg-white/8 hover:text-white"
            aria-label="Закрыть"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* File Tabs + Copy Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 bg-[#121720] px-5 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {SINATRA_TEMPLATES.map((tpl, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={tpl.path}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-blue-500/15 text-blue-300 ring-1 ring-blue-500/35"
                      : "text-[#8b949e] hover:bg-white/5 hover:text-[#e6edf3]"
                  }`}
                >
                  <FileCode2 className="h-3.5 w-3.5" />
                  <span className="font-mono-code">{tpl.path}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600/90 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm ring-1 ring-white/15 transition hover:bg-emerald-500"
          >
            {copiedPath === currentFile.path ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Скопировано!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Скопировать {currentFile.label}
              </>
            )}
          </button>
        </div>

        {/* Description Banner */}
        <div className="border-b border-white/6 bg-[#0d1117]/80 px-5 py-2 text-xs text-[#8b949e]">
          {currentFile.description}
        </div>

        {/* Highlighted Code Body */}
        <div className="syntax-surface flex-1 overflow-auto py-3">
          <table className="w-full border-collapse font-mono-code text-[12.5px] leading-[1.65]">
            <tbody>
              {highlightedLines.map((lineHtml, idx) => (
                <tr key={idx} className="hover:bg-white/[0.025]">
                  <td className="syntax-gutter w-[1%] min-w-[48px] select-none border-r border-white/6 px-3.5 text-right tabular-nums">
                    {idx + 1}
                  </td>
                  <td
                    className="syntax-content whitespace-pre px-4"
                    dangerouslySetInnerHTML={{
                      __html: lineHtml || " ",
                    }}
                  />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
