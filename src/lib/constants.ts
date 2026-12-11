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
    id: "typescript",
    label: "TypeScript",
    ext: "ts",
    dotColor: "#38bdf8",
    badgeBg: "rgba(56, 189, 248, 0.14)",
    badgeText: "#7dd3fc",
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
    id: "python",
    label: "Python",
    ext: "py",
    dotColor: "#3b82f6",
    badgeBg: "rgba(59, 130, 246, 0.14)",
    badgeText: "#93c5fd",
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
    id: "sql",
    label: "SQL",
    ext: "sql",
    dotColor: "#06b6d4",
    badgeBg: "rgba(6, 182, 212, 0.14)",
    badgeText: "#67e8f9",
  },
  {
    id: "html",
    label: "HTML",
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
    id: "scss",
    label: "SCSS",
    ext: "scss",
    dotColor: "#db2777",
    badgeBg: "rgba(219, 39, 119, 0.14)",
    badgeText: "#f9a8d4",
  },
  {
    id: "csharp",
    label: "C#",
    ext: "cs",
    dotColor: "#8b5cf6",
    badgeBg: "rgba(139, 92, 246, 0.14)",
    badgeText: "#c4b5fd",
  },
  {
    id: "php",
    label: "PHP",
    ext: "php",
    dotColor: "#6366f1",
    badgeBg: "rgba(99, 102, 241, 0.14)",
    badgeText: "#a5b4fc",
  },
  {
    id: "kotlin",
    label: "Kotlin",
    ext: "kt",
    dotColor: "#7c3aed",
    badgeBg: "rgba(124, 58, 237, 0.14)",
    badgeText: "#c4b5fd",
  },
  {
    id: "swift",
    label: "Swift",
    ext: "swift",
    dotColor: "#f59e0b",
    badgeBg: "rgba(245, 158, 11, 0.14)",
    badgeText: "#fcd34d",
  },
  {
    id: "yaml",
    label: "YAML",
    ext: "yaml",
    dotColor: "#10b981",
    badgeBg: "rgba(16, 185, 129, 0.14)",
    badgeText: "#6ee7b7",
  },
  {
    id: "dockerfile",
    label: "Dockerfile",
    ext: "Dockerfile",
    dotColor: "#0ea5e9",
    badgeBg: "rgba(14, 165, 233, 0.14)",
    badgeText: "#7dd3fc",
  },
  {
    id: "markdown",
    label: "Markdown",
    ext: "md",
    dotColor: "#8b5cf6",
    badgeBg: "rgba(139, 92, 246, 0.14)",
    badgeText: "#c4b5fd",
  },
  {
    id: "xml",
    label: "XML",
    ext: "xml",
    dotColor: "#059669",
    badgeBg: "rgba(5, 150, 105, 0.14)",
    badgeText: "#6ee7b7",
  },
  {
    id: "powershell",
    label: "PowerShell",
    ext: "ps1",
    dotColor: "#0891b2",
    badgeBg: "rgba(8, 145, 178, 0.14)",
    badgeText: "#67e8f9",
  },
  {
    id: "lua",
    label: "Lua",
    ext: "lua",
    dotColor: "#ea580c",
    badgeBg: "rgba(234, 88, 12, 0.14)",
    badgeText: "#fed7aa",
  },
  {
    id: "ruby",
    label: "Ruby",
    ext: "rb",
    dotColor: "#ef4444",
    badgeBg: "rgba(239, 68, 68, 0.14)",
    badgeText: "#fca5a5",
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
    id: "json",
    label: "JSON",
    ext: "json",
    dotColor: "#10b981",
    badgeBg: "rgba(16, 185, 129, 0.14)",
    badgeText: "#6ee7b7",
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
    ts: "typescript",
    js: "javascript",
    mjs: "javascript",
    jsx: "javascript",
    tsx: "typescript",
    html: "html",
    htm: "html",
    css: "css",
    scss: "scss",
    php: "php",
    kt: "kotlin",
    swift: "swift",
    yaml: "yaml",
    yml: "yaml",
    md: "markdown",
    xml: "xml",
    ps1: "powershell",
    lua: "lua",
    rb: "ruby",
    erb: "html",
    ru: "ruby",
    py: "python",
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
    json: "json",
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
  { value: "on_read", label: "После первого просмотра", seconds: 0 },
];

export const TTL_SECONDS_MAP: Record<string, number> = Object.fromEntries(
  TTL_OPTIONS.map((t) => [t.value, t.seconds])
) as Record<string, number>;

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
  typescript: {
    title: "snippet.ts",
    code: `// Типизированный REST API обработчик
import { z } from "zod";

const UserSchema = z.object({
  id: z.string(),
  name: z.string().min(2),
  email: z.string().email(),
  createdAt: z.string().datetime(),
});

type User = z.infer<typeof UserSchema>;

export async function getUser(id: string): Promise<User> {
  const response = await fetch(\`/api/users/\${id}\`);
  const data = await response.json();
  
  return UserSchema.parse(data);
}

// Пример использования
async function main() {
  try {
    const user = await getUser("123");
    console.log("Пользователь:", user.name);
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error("Ошибка валидации:", error.errors);
    }
  }
}`,
  },
  javascript: {
    title: "snippet.js",
    code: `// Debounce функция для оптимизации событий
export function createDebounce(fn, waitMs = 250) {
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
}

// Пример использования с resize
const handleResize = createDebounce(() => {
  console.log("Размер окна:", window.innerWidth);
}, 200);

window.addEventListener("resize", handleResize);`,
  },
  python: {
    title: "snippet.py",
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
  go: {
    title: "snippet.go",
    code: `package main

import (
	"context"
	"fmt"
	"time"
)

type Task struct {
	ID        int
	Name      string
	CreatedAt time.Time
}

type TaskManager struct {
	tasks []Task
}

func NewTaskManager() *TaskManager {
	return &TaskManager{
		tasks: make([]Task, 0),
	}
}

func (tm *TaskManager) AddTask(name string) int {
	task := Task{
		ID:        len(tm.tasks) + 1,
		Name:      name,
		CreatedAt: time.Now(),
	}
	tm.tasks = append(tm.tasks, task)
	return task.ID
}

func main() {
	manager := NewTaskManager()
	id := manager.AddTask("Обработать заказ")
	fmt.Printf("Создана задача #%d: %s\n", id, manager.tasks[0].Name)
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
WHERE expires_at > strftime('%s', 'now')
  AND burned = FALSE
GROUP BY language
ORDER BY active_count DESC;`,
  },
  html: {
    title: "snippet.html",
    code: `<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Пример компонента</title>
    <style>
        .card {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 12px;
            padding: 2rem;
            color: white;
            box-shadow: 0 10px 25px rgba(0,0,0,0.1);
        }
    </style>
</head>
<body>
    <div class="card">
        <h1>Заголовок компонента</h1>
        <p>Это пример HTML с современным дизайном</p>
    </div>
</body>
</html>`,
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
