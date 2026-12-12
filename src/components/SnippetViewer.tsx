"use client";

import {
  getLanguageConfig,
  SYNTAX_THEMES,
  type SyntaxThemeId,
} from "@/lib/constants";
import {
  formatByteSize,
  formatHumanTime,
  formatRemainingTime,
  pluralizeRu,
} from "@/lib/format";
import {
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Flame,
  GitFork,
  Image as ImageIcon,
  Link2,
  Loader2,
  Lock,
  Palette,
  ShieldAlert,
  Sparkles,
  Trash2,
  User,
  WrapText,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

// ============================================================
// ТИПЫ ДЛЯ ОТВЕТОВ API
// ============================================================

/** Универсальная обёртка ответа Duskdrop API */
interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

/** Ответ для reveal (burn-after-read) */
interface RevealData {
  content: string;
  highlightedLines: string[];
}

/** Ответ для password-protected snippet */
interface PasswordResponse {
  snippet: {
    content: string;
    highlightedLines?: string[];
    deleteToken?: string | null;
  };
}

// ============================================================
// КОМПОНЕНТ SNIPPET VIEWER
// ============================================================

interface SnippetViewerProps {
  slug: string;
  title: string | null;
  language: string;
  author: string | null;
  views: number;
  createdAtIso: string;
  expiresAtIso: string;
  burnAfterRead: boolean;
  justCreated: boolean;
  initialContent: string | null;
  initialHighlightedLines: string[];
}

export function SnippetViewer({
  slug,
  title,
  language,
  author,
  views,
  createdAtIso,
  expiresAtIso,
  burnAfterRead,
  justCreated,
  initialContent,
  initialHighlightedLines,
}: SnippetViewerProps) {
  const langConfig = getLanguageConfig(language);
  const displayFilename = title || `duskdrop-${slug}.${langConfig.ext}`;

  const [origin, setOrigin] = useState("");
  const [theme, setTheme] = useState<SyntaxThemeId>("monokai");
  const [wordWrap, setWordWrap] = useState(false);

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [deleteToken, setDeleteToken] = useState<string | null>(null);

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [lineRange, setLineRange] = useState<[number, number] | null>(null);

  // State for Burn-After-Read reveal
  const [content, setContent] = useState<string | null>(initialContent);
  const [highlightedLines, setHighlightedLines] = useState<string[]>(
    initialHighlightedLines
  );
  const [isRevealing, setIsRevealing] = useState(false);
  const [revealError, setRevealError] = useState<string | null>(null);
  const [wasBurnedJustNow, setWasBurnedJustNow] = useState(false);

  useEffect(() => {
    // Determine origin once on mount
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }

    const handleThemeChange = (next: SyntaxThemeId) => {
      setTheme(next);
      window.localStorage.setItem("duskdrop_syntax_theme", next);
    };

    const savedTheme = window.localStorage.getItem(
      "duskdrop_syntax_theme"
    ) as SyntaxThemeId | null;
    if (savedTheme && SYNTAX_THEMES.some((t) => t.id === savedTheme)) {
      handleThemeChange(savedTheme);
    }

    // Parse #L5 or #L5-L12 hash
    const hash = window.location.hash;
    const match = /^#L(\d+)(?:-L?(\d+))?$/i.exec(hash);
    if (match) {
      const a = parseInt(match[1], 10);
      const b = match[2] ? parseInt(match[2], 10) : a;
      const start = Math.min(a, b);
      const end = Math.max(a, b);
      setLineRange([start, end]);
      requestAnimationFrame(() => {
        const row = document.getElementById(`L${start}`);
        row?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }

    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 15_000);
    return () => clearInterval(interval);
  }, []);

  const handleThemeChange = (next: SyntaxThemeId) => {
    setTheme(next);
    window.localStorage.setItem("duskdrop_syntax_theme", next);
  };

  const shareUrl = useMemo(() => {
    const base = origin ? `${origin}/${slug}` : `/${slug}`;
    if (!lineRange) return base;
    const [start, end] = lineRange;
    return start === end ? `${base}#L${start}` : `${base}#L${start}-L${end}`;
  }, [origin, slug, lineRange]);

  const remaining = useMemo(
    () => formatRemainingTime(expiresAtIso, nowMs),
    [expiresAtIso, nowMs]
  );

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // ignore
    }
  };

  const handleCopyCode = async () => {
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2200);
    } catch {
      // ignore
    }
  };

  const handleDownload = () => {
    if (!content) return;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = displayFilename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleLineClick = (
    lineNumber: number,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    let nextRange: [number, number] | null;
    if (e.shiftKey && lineRange) {
      const anchor = lineRange[0];
      nextRange = [
        Math.min(anchor, lineNumber),
        Math.max(anchor, lineNumber),
      ];
    } else if (
      lineRange &&
      lineRange[0] === lineNumber &&
      lineRange[1] === lineNumber
    ) {
      nextRange = null;
    } else {
      nextRange = [lineNumber, lineNumber];
    }

    setLineRange(nextRange);
    const hash = !nextRange
      ? window.location.pathname + window.location.search
      : nextRange[0] === nextRange[1]
      ? `#L${nextRange[0]}`
      : `#L${nextRange[0]}-L${nextRange[1]}`;
    window.history.replaceState(null, "", hash);
  };

  const handleRevealBurnSnippet = async () => {
    if (isRevealing) return;
    setIsRevealing(true);
    setRevealError(null);

    try {
      const res = await fetch(`/api/snippets/${slug}/reveal`, {
        method: "POST",
      });
      const data = (await res.json()) as ApiResponse<RevealData>;

      if (!res.ok || !data.ok || !data.data) {
        setRevealError(
          data.error || "Ссылка уже была открыта или срок её жизни истёк."
        );
        setIsRevealing(false);
        return;
      }

      setContent(data.data.content);
      setHighlightedLines(data.data.highlightedLines);
      setWasBurnedJustNow(true);
      setIsRevealing(false);
    } catch {
      setRevealError("Ошибка соединения с сервером.");
      setIsRevealing(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);

    try {
      const res = await fetch(`/api/snippets/${slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as ApiResponse<PasswordResponse>;

      if (!res.ok || !data.ok || !data.data) {
        setPasswordError(data.error || "Неверный пароль");
        return;
      }

      setContent(data.data.snippet.content);
      setHighlightedLines(data.data.snippet.highlightedLines || []);
      setDeleteToken(data.data.snippet.deleteToken || null);
    } catch {
      setPasswordError("Ошибка соединения с сервером");
    }
  };

  const handleDeleteSnippet = async () => {
    if (!deleteToken) return;

    try {
      const res = await fetch(
        `/api/snippets/${slug}/delete?token=${encodeURIComponent(deleteToken)}`,
        { method: "POST" }
      );
      const data = (await res.json()) as ApiResponse<null>;

      if (!res.ok || !data.ok) {
        alert(data.error || "Не удалось удалить сниппет");
        return;
      }

      alert("Сниппет удалён");
      window.location.href = "/";
    } catch {
      alert("Ошибка при удалении сниппета");
    }
  };

  const handleFormatCode = () => {
    if (!content) return;

    // Simple auto-indent for popular languages
    const lines = content.split("\n");
    const formattedLines = lines.map((line) => {
      const trimmed = line.trim();

      if (
        language === "python" ||
        language === "py" ||
        language === "javascript" ||
        language === "typescript" ||
        language === "js" ||
        language === "ts" ||
        language === "java" ||
        language === "cpp" ||
        language === "c"
      ) {
        // Preserve relative indentation by counting original leading spaces/tabs
        const originalIndent = line.length - line.trimStart().length;
        const normalizedIndent = Math.floor(originalIndent / 2) * 2;
        return " ".repeat(normalizedIndent) + trimmed;
      }

      return line;
    });

    setContent(formattedLines.join("\n"));
  };

  const handleSaveAsImage = async () => {
    const element = document.querySelector(".syntax-surface") as HTMLElement;
    if (!element) return;

    try {
      const html2canvasModule = await import("html2canvas");
      const html2canvas = html2canvasModule.default;

      const canvas = await html2canvas(element, {
        backgroundColor: "#0f131a",
        scale: 2,
        useCORS: true,
        logging: false,
      });

      const link = document.createElement("a");
      link.download = `${displayFilename}.png`;
      link.href = canvas.toDataURL();
      link.click();
    } catch (error) {
      console.error("Error saving as image:", error);
      alert("Не удалось сохранить изображение");
    }
  };

  const lineCount = highlightedLines.length;

  return (
    <div className="space-y-5" data-syntax-theme={theme}>
      {/* Top Share Link Card */}
      <div className="rounded-2xl border border-blue-500/25 bg-gradient-to-b from-blue-500/[0.08] to-[#0f131a]/95 p-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.7)]">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium text-blue-300">
            <Link2 className="h-3.5 w-3.5" />
            <span>Короткая ссылка для обмена</span>
            {justCreated && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                <Sparkles className="h-3 w-3" />
                Готово!
              </span>
            )}
            {lineRange && (
              <span className="rounded-full border border-blue-400/30 bg-blue-500/15 px-2 py-0.5 font-mono-code text-[11px] text-blue-200">
                {lineRange[0] === lineRange[1]
                  ? `Строка ${lineRange[0]}`
                  : `Строки ${lineRange[0]}–${lineRange[1]}`}
              </span>
            )}
          </div>

          <div
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tabular-nums ${
              wasBurnedJustNow
                ? "border-amber-500/35 bg-amber-500/15 text-amber-300"
                : remaining.isUrgent
                ? "border-amber-500/35 bg-amber-500/12 text-amber-300"
                : "border-white/10 bg-white/[0.04] text-[#8b949e]"
            }`}
          >
            <Clock className="h-3 w-3" />
            <span>
              {wasBurnedJustNow
                ? "Удалён с сервера после чтения"
                : `Истекает через ${remaining.text}`}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <input
            id="share-url"
            type="text"
            readOnly
            value={shareUrl}
            onClick={(e) => e.currentTarget.select()}
            className="flex-1 rounded-xl border border-white/12 bg-[#090b10]/85 px-3.5 py-2.5 font-mono-code text-sm text-[#79c0ff] selection:bg-blue-500/30 focus:border-blue-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-gradient-to-b from-[#3fb950] to-[#2ea043] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_4px_16px_rgba(46,160,67,0.35),inset_0_1px_0_rgba(255,255,255,0.22)] transition hover:brightness-110 active:scale-[0.98]"
          >
            {copiedLink ? (
              <>
                <Check className="h-4 w-4" />
                <span>Скопировано!</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Копировать ссылку</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Metadata Pills Bar */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[#8b949e] tabular-nums">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
          style={{
            backgroundColor: langConfig.badgeBg,
            color: langConfig.badgeText,
          }}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: langConfig.dotColor }}
          />
          {langConfig.label}
        </span>

        <span>создан {formatHumanTime(createdAtIso)}</span>
        <span className="text-white/20">·</span>
        <span>истекает {formatHumanTime(expiresAtIso)}</span>

        {author && (
          <>
            <span className="text-white/20">·</span>
            <span className="inline-flex items-center gap-1 text-[#c9d1d9]">
              <User className="h-3.5 w-3.5 text-[#8b949e]" />
              автор:{" "}
              <strong className="font-semibold text-white">{author}</strong>
            </span>
          </>
        )}

        {content !== null && (
          <>
            <span className="text-white/20">·</span>
            <span>
              {lineCount}{" "}
              {pluralizeRu(lineCount, ["строка", "строки", "строк"])} (
              {formatByteSize(content)})
            </span>
          </>
        )}

        {!burnAfterRead && (
          <>
            <span className="text-white/20">·</span>
            <span className="inline-flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {views}{" "}
              {pluralizeRu(views, ["просмотр", "просмотра", "просмотров"])}
            </span>
          </>
        )}
      </div>

      {/* Password Protected Screen */}
      {content === null && !burnAfterRead && (
        <div className="rounded-2xl border border-yellow-500/30 bg-gradient-to-b from-yellow-500/[0.08] to-[#0f131a] p-6 text-center shadow-[0_24px_60px_-16px_rgba(0,0,0,0.75)]">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-yellow-400/30 bg-yellow-500/15 text-yellow-300 shadow-[0_0_30px_rgba(245,158,11,0.2)]">
            <Lock className="h-6 w-6" />
          </div>

          <h2 className="text-lg font-bold text-white">
            Этот сниппет защищён паролем
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#8b949e]">
            Введите пароль, чтобы просмотреть содержимое сниппета
          </p>

          {passwordError && (
            <div className="mx-auto mt-4 flex max-w-md items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
              <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{passwordError}</span>
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="mt-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Введите пароль"
                className="flex-1 rounded-xl border border-white/10 bg-[#151b24] px-4 py-2.5 text-sm text-[#e6edf3] placeholder-[#5c6573] transition hover:border-white/20 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/20 focus:outline-none"
                autoFocus
              />
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-blue-500/35 bg-blue-500/15 px-5 py-2.5 text-sm font-semibold text-blue-200 transition hover:bg-blue-500/25 hover:text-white"
              >
                Открыть
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Token Actions */}
      {deleteToken && (
        <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm text-green-300">
              <Trash2 className="mr-1 inline h-4 w-4" />
              Авторские права: вы можете удалить этот сниппет
            </span>
            <button
              onClick={handleDeleteSnippet}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/25"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Удалить
            </button>
          </div>
        </div>
      )}

      {/* Burn-After-Read Vault Screen (if not revealed yet) */}
      {burnAfterRead && content === null ? (
        <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-b from-amber-500/[0.08] to-[#0f131a] p-8 text-center shadow-[0_24px_60px_-16px_rgba(0,0,0,0.75)]">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-500/15 text-amber-300 shadow-[0_0_30px_rgba(245,158,11,0.2)]">
            <Flame className="h-7 w-7" />
          </div>

          {justCreated ? (
            <>
              <h2 className="text-lg font-bold text-white">
                Одноразовая ссылка создана и ожидает получателя
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#8b949e]">
                Мы специально не открыли код автоматически, чтобы ссылка не
                сгорела у вас в браузере. Скопируйте адрес выше и отправьте
                собеседнику — при первом открытии сниппет будет показан и
                немедленно удалён из базы данных.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
                >
                  <Copy className="h-4 w-4" />
                  {copiedLink
                    ? "Ссылка скопирована!"
                    : "Скопировать одноразовую ссылку"}
                </button>
                <button
                  type="button"
                  onClick={handleRevealBurnSnippet}
                  disabled={isRevealing}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-[#c9d1d9] transition hover:bg-white/[0.08]"
                >
                  {isRevealing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Flame className="h-3.5 w-3.5 text-amber-400" />
                  )}
                  Проверить и сжечь прямо сейчас
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-lg font-bold text-white">
                Вам отправили одноразовый сниппет кода
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#8b949e]">
                Нажмите кнопку ниже, чтобы расшифровать и показать содержимое.
                Сразу после этого запись будет безвозвратно удалена с сервера, и
                повторно открыть ссылку не получится.
              </p>

              {revealError && (
                <div className="mx-auto mt-4 flex max-w-md items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
                  <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>{revealError}</span>
                </div>
              )}

              <div className="mt-6">
                <button
                  type="button"
                  onClick={handleRevealBurnSnippet}
                  disabled={isRevealing}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-amber-400/35 bg-gradient-to-b from-amber-500 to-amber-600 px-6 py-3 text-sm font-semibold text-slate-950 shadow-[0_8px_24px_rgba(245,158,11,0.35)] transition hover:brightness-105 disabled:opacity-60"
                >
                  {isRevealing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Открываем…</span>
                    </>
                  ) : (
                    <>
                      <Flame className="h-4 w-4" />
                      <span>Показать код и сжечь ссылку</span>
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      ) : (
        /* Highlighted Code IDE Window */
        <div className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0f131a] shadow-[0_28px_70px_-16px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.06)]">
          {wasBurnedJustNow && (
            <div className="flex items-center gap-2 border-b border-amber-500/25 bg-amber-500/12 px-4 py-2.5 text-xs text-amber-200">
              <Flame className="h-4 w-4 shrink-0 text-amber-400" />
              <span>
                Ссылка уничтожена на сервере. Сохраните или скопируйте код до
                закрытия страницы!
              </span>
            </div>
          )}

          {/* Window Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#151b24] px-4 py-2.5">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-[#ff5f56]/90 ring-1 ring-black/20" />
                <span className="h-3 w-3 rounded-full bg-[#ffbd2e]/90 ring-1 ring-black/20" />
                <span className="h-3 w-3 rounded-full bg-[#27c93f]/90 ring-1 ring-black/20" />
              </div>
              <span className="font-mono-code text-xs font-medium text-[#c9d1d9]">
                {displayFilename}
              </span>
            </div>

            {/* Viewer Actions */}
            <div className="flex flex-wrap items-center gap-1.5">
              {/* Theme Switcher */}
              <div className="hidden items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#0b0e14]/80 px-2.5 py-1.5 sm:inline-flex">
                <Palette className="h-3.5 w-3.5 text-[#8b949e]" />
                <select
                  value={theme}
                  onChange={(e) =>
                    handleThemeChange(e.target.value as SyntaxThemeId)
                  }
                  aria-label="Тема подсветки"
                  className="cursor-pointer bg-transparent text-xs font-medium text-[#c9d1d9] focus:outline-none"
                >
                  {SYNTAX_THEMES.map((t) => (
                    <option key={t.id} value={t.id} className="bg-[#151b24]">
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Word Wrap Toggle */}
              <button
                type="button"
                onClick={() => setWordWrap((w) => !w)}
                title="Перенос длинных строк"
                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                  wordWrap
                    ? "border-blue-500/40 bg-blue-500/15 text-blue-300"
                    : "border-white/[0.08] bg-white/[0.03] text-[#8b949e] hover:bg-white/[0.07] hover:text-[#e6edf3]"
                }`}
              >
                <WrapText className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Перенос</span>
              </button>

              {/* Format Code */}
              <button
                type="button"
                onClick={handleFormatCode}
                title="Автоформатирование кода"
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-[#c9d1d9] transition hover:bg-white/[0.08] hover:text-white"
              >
                <Sparkles className="h-3.5 w-3.5 text-purple-400" />
                <span className="hidden md:inline">Формат</span>
              </button>

              {!burnAfterRead && (
                <>
                  {/* Fork Link */}
                  <Link
                    href={`/?fork=${slug}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-[#c9d1d9] transition hover:bg-white/[0.08] hover:text-white"
                    title="Изменить копию и получить новую ссылку"
                  >
                    <GitFork className="h-3.5 w-3.5 text-purple-400" />
                    <span className="hidden sm:inline">Форкнуть</span>
                  </Link>

                  {/* Raw View */}
                  <a
                    href={`/api/snippets/${slug}/raw`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-[#c9d1d9] transition hover:bg-white/[0.08] hover:text-white"
                    title="Открыть чистый текст (Raw)"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-[#8b949e]" />
                    <span>Raw</span>
                  </a>
                </>
              )}

              {/* Download File */}
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-[#c9d1d9] transition hover:bg-white/[0.08] hover:text-white"
                title="Скачать файл"
              >
                <Download className="h-3.5 w-3.5 text-[#8b949e]" />
                <span className="hidden lg:inline">Скачать</span>
              </button>

              {/* Save as Image */}
              <button
                type="button"
                onClick={handleSaveAsImage}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-[#c9d1d9] transition hover:bg-white/[0.08] hover:text-white"
                title="Сохранить как картинку"
              >
                <ImageIcon className="h-3.5 w-3.5 text-[#8b949e]" />
                <span className="hidden xl:inline">Картинка</span>
              </button>

              {/* Copy Code Primary Action */}
              <button
                type="button"
                onClick={handleCopyCode}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  copiedCode
                    ? "border-emerald-400/40 bg-emerald-500/20 text-emerald-300"
                    : "border-blue-500/35 bg-blue-500/15 text-blue-200 hover:bg-blue-500/25 hover:text-white"
                }`}
              >
                {copiedCode ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Скопировано!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Скопировать код</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Code Table with Line Numbers */}
          <div className="syntax-surface overflow-x-auto py-3.5">
            <table className="w-full border-collapse font-mono-code text-[13.5px] leading-[1.65]">
              <tbody>
                {highlightedLines.map((lineHtml, idx) => {
                  const lineNum = idx + 1;
                  const isHighlighted =
                    lineRange !== null &&
                    lineNum >= lineRange[0] &&
                    lineNum <= lineRange[1];

                  return (
                    <tr
                      key={lineNum}
                      id={`L${lineNum}`}
                      className={`code-row ${
                        isHighlighted ? "is-highlighted bg-blue-500/20" : ""
                      }`}
                    >
                      <td className="w-[1%] min-w-[52px] select-none border-r border-white/[0.06] pr-3.5 pl-3 text-right align-top">
                        <button
                          type="button"
                          onClick={(e) => handleLineClick(lineNum, e)}
                          title="Нажмите для ссылки на строку (Shift+клик — диапазон)"
                          className={`line-num-btn syntax-gutter w-full cursor-pointer text-right tabular-nums transition hover:text-[#e6edf3] ${
                            isHighlighted ? "text-blue-400 bg-blue-500/20" : ""
                          }`}
                        >
                          {lineNum}
                        </button>
                      </td>
                      <td
                        className={`syntax-content px-4 ${
                          wordWrap
                            ? "break-words whitespace-pre-wrap"
                            : "whitespace-pre"
                        } ${isHighlighted ? "bg-blue-500/20" : ""}`}
                        dangerouslySetInnerHTML={{
                          __html: lineHtml || "&nbsp;",
                        }}
                      />
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Bottom Hint Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] bg-[#121720] px-4 py-2 text-[11px] text-[#6e7681]">
            <span>
              Совет: нажмите на номер строки (или{" "}
              <kbd className="rounded border border-white/10 px-1 py-0.2 font-mono-code text-[#8b949e]">
                Shift + клик
              </kbd>
              ), чтобы поделиться конкретным участком кода
            </span>
            <span className="font-mono-code text-[#8b949e]">UTF-8</span>
          </div>
        </div>
      )}
    </div>
  );
}