export interface LanguageConfig {
  id: string;
  label: string;
  ext: string;
  dotColor: string;
  badgeBg: string;
  badgeText: string;
}

export const LANGUAGES: LanguageConfig[] = [
  {
    id: "ruby",
    label: "Ruby",
    ext: "rb",
    dotColor: "#ef4444",
    badgeBg: "rgba(239, 68, 68, 0.14)",
    badgeText: "#fca5a5",
  },
  {
    id: "python",
    label: "Python",
    ext: "py",
    dotColor: "#3b82f6",
    badgeBg: "rgba(59, 130, 246, 0.14)",
    badgeText: "#93c5fd",
  },
  {
    id: "javascript",
    label: "JavaScript",
    ext: "js",
    dotColor: "#eab308",
    badgeBg: "rgba(234, 179, 8, 0.14)",
    badgeText: "#fde047",
  },
  {
    id: "typescript",
    label: "TypeScript",
    ext: "ts",
    dotColor: "#38bdf8",
    badgeBg: "rgba(56, 189, 248, 0.14)",
    badgeText: "#7dd3fc",
  },
  {
    id: "html",
    label: "HTML / ERB",
    ext: "html",
    dotColor: "#f97316",
    badgeBg: "rgba(249, 115, 22, 0.14)",
    badgeText: "#fdba74",
  },
  {
    id: "css",
    label: "CSS",
    ext: "css",
    dotColor: "#a855f7",
    badgeBg: "rgba(168, 85, 247, 0.14)",
    badgeText: "#d8b4fe",
  },
  {
    id: "json",
    label: "JSON",
    ext: "json",
    dotColor: "#10b981",
    badgeBg: "rgba(16, 185, 129, 0.14)",
    badgeText: "#6ee7b7",
  },
  {
    id: "sql",
    label: "SQL",
    ext: "sql",
    dotColor: "#06b6d4",
    badgeBg: "rgba(6, 182, 212, 0.14)",
    badgeText: "#67e8f9",
  },
  {
    id: "go",
    label: "Go",
    ext: "go",
    dotColor: "#22d3ee",
    badgeBg: "rgba(34, 211, 238, 0.14)",
    badgeText: "#a5f3fc",
  },
  {
    id: "java",
    label: "Java",
    ext: "java",
    dotColor: "#f59e0b",
    badgeBg: "rgba(245, 158, 11, 0.14)",
    badgeText: "#fcd34d",
  },
  {
    id: "cpp",
    label: "C++",
    ext: "cpp",
    dotColor: "#6366f1",
    badgeBg: "rgba(99, 102, 241, 0.14)",
    badgeText: "#a5b4fc",
  },
  {
    id: "rust",
    label: "Rust",
    ext: "rs",
    dotColor: "#fb923c",
    badgeBg: "rgba(251, 146, 60, 0.14)",
    badgeText: "#fdba74",
  },
  {
    id: "bash",
    label: "Bash",
    ext: "sh",
    dotColor: "#4ade80",
    badgeBg: "rgba(74, 222, 128, 0.14)",
    badgeText: "#86efac",
  },
  {
    id: "plaintext",
    label: "Plaintext",
    ext: "txt",
    dotColor: "#94a3b8",
    badgeBg: "rgba(148, 163, 184, 0.14)",
    badgeText: "#cbd5e1",
  },
];

export const LANGUAGE_MAP: Record<string, LanguageConfig> = Object.fromEntries(
  LANGUAGES.map((l) => [l.id, l])
);

export function getLanguageConfig(lang: string | null | undefined): LanguageConfig {
  if (!lang) return LANGUAGE_MAP.plaintext;
  return LANGUAGE_MAP[lang.toLowerCase()] ?? LANGUAGE_MAP.plaintext;
}

export function detectLanguageFromFilename(filename: string): string | null {
  const clean = filename.trim().toLowerCase();
  if (!clean.includes(".")) return null;
  const ext = clean.split(".").pop() ?? "";
  const extMap: Record<string, string> = {
    rb: "ruby",
    erb: "html",
    ru: "ruby",
    py: "python",
    js: "javascript",
    mjs: "javascript",
    jsx: "javascript",
    ts: "typescript",
    tsx: "typescript",
    html: "html",
    htm: "html",
    css: "css",
    scss: "css",
    json: "json",
    sql: "sql",
    go: "go",
    java: "java",
    cpp: "cpp",
    cc: "cpp",
    cxx: "cpp",
    h: "cpp",
    hpp: "cpp",
    rs: "rust",
    sh: "bash",
    zsh: "bash",
    bash: "bash",
    txt: "plaintext",
    md: "plaintext",
  };
  return extMap[ext] ?? null;
}

export interface TtlOption {
  value: string;
  label: string;
  seconds: number;
}

export const TTL_OPTIONS: TtlOption[] = [
  { value: "15m", label: "15 минут", seconds: 15 * 60 },
  { value: "1h", label: "1 час", seconds: 60 * 60 },
  { value: "1d", label: "1 день", seconds: 24 * 60 * 60 },
  { value: "7d", label: "7 дней", seconds: 7 * 24 * 60 * 60 },
  { value: "30d", label: "30 дней", seconds: 30 * 24 * 60 * 60 },
];

export const TTL_SECONDS_MAP: Record<string, number> = Object.fromEntries(
  TTL_OPTIONS.map((t) => [t.value, t.seconds])
);

export type SyntaxThemeId = "monokai" | "github-dark" | "tokyo-night" | "dracula";

export interface SyntaxThemeOption {
  id: SyntaxThemeId;
  label: string;
  swatch: string;
}

export const SYNTAX_THEMES: SyntaxThemeOption[] = [
  { id: "monokai", label: "Monokai Pro", swatch: "#f92672" },
  { id: "github-dark", label: "GitHub Dark", swatch: "#58a6ff" },
  { id: "tokyo-night", label: "Tokyo Night", swatch: "#7aa2f7" },
  { id: "dracula", label: "Dracula", swatch: "#bd93f9" },
];

export const SAMPLE_SNIPPETS: Record<string, { title: string; code: string }> = {
  ruby: {
    title: "rate_limiter.rb",
    code: `# Потокобезопасный Token Bucket ограничитель запросов
class TokenBucket
  def initialize(capacity:, refill_rate:)
    @capacity = capacity.to_f
    @tokens = capacity.to_f
    @refill_rate = refill_rate.to_f
    @last_refill = Process.clock_gettime(Process::CLOCK_MONOTONIC)
    @mutex = Mutex.new
  end

  def allow?(cost = 1.0)
    @mutex.synchronize do
      refill!
      return false if @tokens < cost

      @tokens -= cost
      true
    end
  end

  private

  def refill!
    now = Process.clock_gettime(Process::CLOCK_MONOTONIC)
    elapsed = now - @last_refill
    @tokens = [@capacity, @tokens + elapsed * @refill_rate].min
    @last_refill = now
  end
end

limiter = TokenBucket.new(capacity: 10, refill_rate: 2.5)
puts "Запрос разрешён: #{limiter.allow?}"`,
  },
  python: {
    title: "retry_async.py",
    code: `import asyncio
import functools
from typing import Callable, TypeVar

T = TypeVar("T")

def with_backoff(retries: int = 3, base_delay: float = 0.4):
    """Асинхронный декоратор повторных попыток с экспоненциальной паузой."""
    def decorator(fn: Callable[..., T]):
        @functools.wraps(fn)
        async def wrapper(*args, **kwargs) -> T:
            for attempt in range(1, retries + 1):
                try:
                    return await fn(*args, **kwargs)
                except Exception as exc:
                    if attempt == retries:
                        raise
                    delay = base_delay * (2 ** (attempt - 1))
                    print(f"[попытка {attempt}/{retries}] ошибка: {exc} -> ждём {delay:.1f}с")
                    await asyncio.sleep(delay)
        return wrapper
    return decorator`,
  },
  javascript: {
    title: "debounce.js",
    code: `export function createDebounce(fn, waitMs = 250) {
  let timerId = null;

  function debounced(...args) {
    if (timerId !== null) clearTimeout(timerId);
    timerId = setTimeout(() => {
      timerId = null;
      fn.apply(this, args);
    }, waitMs);
  }

  debounced.cancel = () => {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  };

  return debounced;
}`,
  },
  sql: {
    title: "active_snippets.sql",
    code: `SELECT
  language,
  COUNT(*) AS active_count,
  SUM(views) AS total_views,
  ROUND(AVG(LENGTH(content))) AS avg_chars
FROM snippets
WHERE expires_at > NOW()
  AND burned = FALSE
GROUP BY language
ORDER BY active_count DESC;`,
  },
};

export interface LanguageStats {
  language: string;
  count: number;
  totalViews: number;
  avgSize: number;
}

export interface UserStats {
  author: string;
  snippetCount: number;
  totalViews: number;
  mostPopularLanguage: string;
}

export interface DailyActivity {
  date: string;
  snippetsCreated: number;
  views: number;
}
