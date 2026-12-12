"use client";

import {
  detectLanguageFromFilename,
  getLanguageConfig,
  LANGUAGES,
  SAMPLE_SNIPPETS,
  SYNTAX_THEMES,
  TTL_OPTIONS,
  TTL_SECONDS_MAP,
  type SyntaxThemeId,
} from "@/lib/constants";
import { formatByteSize, pluralizeRu } from "@/lib/format";
import { autoDetectLanguage, highlightCodeToLines } from "@/lib/highlight";
import {
  AlertCircle,
  ArrowRight,
  Clock,
  Code2,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileCode,
  FileText,
  Flame,
  FolderOpen,
  Loader2,
  Lock,
  Palette,
  Sparkles,
  Trash2,
  Upload,
  User,
  Wand2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

interface SnippetCreatorProps {
  initialContent?: string;
  initialLanguage?: string;
  initialTitle?: string;
}

export function SnippetCreator({
  initialContent = "",
  initialLanguage = "typescript",
  initialTitle = "",
}: SnippetCreatorProps) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);

  const [content, setContent] = useState(initialContent);
  const [language, setLanguage] = useState(initialLanguage);
  const [languageManuallyChosen, setLanguageManuallyChosen] = useState(
    Boolean(initialContent)
  );
  const [title, setTitle] = useState(initialTitle);
  const [ttl, setTtl] = useState("1d");
  const [author, setAuthor] = useState("");
  const [isUnlisted, setIsUnlisted] = useState(false);
  const [burnAfterRead, setBurnAfterRead] = useState(false);
  const [password, setPassword] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [dragSuccess, setDragSuccess] = useState(false);
  const [dragError, setDragError] = useState(false);

  const [mode, setMode] = useState<"write" | "preview">("write");
  const [theme, setTheme] = useState<SyntaxThemeId>("monokai");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wordWrap, setWordWrap] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem(
      "duskdrop_syntax_theme"
    ) as SyntaxThemeId | null;
    if (savedTheme && SYNTAX_THEMES.some((t) => t.id === savedTheme)) {
      handleThemeChange(savedTheme);
    }
    const savedAuthor = window.localStorage.getItem("duskdrop_author_name");
    if (savedAuthor) {
      setAuthor(savedAuthor);
    }
  }, []);

  const handleThemeChange = (nextTheme: SyntaxThemeId) => {
    setTheme(nextTheme);
    window.localStorage.setItem("duskdrop_syntax_theme", nextTheme);
  };

  const lineCount = useMemo(() => {
    if (!content) return 1;
    return content.split("\n").length;
  }, [content]);

  const previewLines = useMemo(() => {
    if (mode !== "preview") return [];
    return highlightCodeToLines(
      content || "// Вставьте код в редактор для предпросмотра",
      language
    );
  }, [content, language, mode]);

  const langConfig = getLanguageConfig(language);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    const detected = detectLanguageFromFilename(val);
    if (detected) {
      setLanguage(detected);
      setLanguageManuallyChosen(true);
    }
  };

  const handleScrollSync = () => {
    if (textareaRef.current && gutterRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setContent(text);
        if (!languageManuallyChosen) {
          const detected = autoDetectLanguage(text);
          if (detected) {
            setLanguage(detected);
          }
        }
        setError(null);
      }
    } catch (err) {
      setError("Не удалось вставить из буфера обмена");
    }
  };

  const handleClearEditor = () => {
    setContent("");
    setError(null);
    setMode("write");
    textareaRef.current?.focus();
  };

  const handleInsertSample = () => {
    const sample =
      SAMPLE_SNIPPETS[language] ??
      SAMPLE_SNIPPETS.typescript;
    setContent(sample.code);
    if (!title) {
      setTitle(sample.title);
    }
    setError(null);
    textareaRef.current?.focus();
  };

  // White list of allowed file extensions
  const ALLOWED_EXTENSIONS = new Set([
    // Text files
    '.txt', '.md', '.csv', '.log', '.toml', '.ini', '.env',
    // Web files
    '.html', '.htm', '.css', '.scss', '.less', '.json', '.xml', '.yaml', '.yml',
    // Source code files
    '.js', '.jsx', '.ts', '.tsx', '.py', '.rb', '.cs', '.cpp', '.c', '.h', '.hpp',
    '.java', '.kt', '.kts', '.go', '.rs', '.php', '.swift', '.dart', '.lua',
    '.sql', '.sh', '.bash', '.zsh', '.ps1', '.bat', '.dockerfile', '.gitignore'
  ]);

  // Extension to language mapping
  const EXTENSION_TO_LANGUAGE: Record<string, string> = {
    '.txt': 'plaintext',
    '.md': 'markdown',
    '.csv': 'csv',
    '.log': 'plaintext',
    '.toml': 'toml',
    '.ini': 'ini',
    '.env': 'ini',
    '.html': 'html',
    '.htm': 'html',
    '.css': 'css',
    '.scss': 'scss',
    '.less': 'less',
    '.json': 'json',
    '.xml': 'xml',
    '.yaml': 'yaml',
    '.yml': 'yaml',
    '.js': 'javascript',
    '.jsx': 'javascript',
    '.ts': 'typescript',
    '.tsx': 'typescript',
    '.py': 'python',
    '.rb': 'ruby',
    '.cs': 'csharp',
    '.cpp': 'cpp',
    '.c': 'c',
    '.h': 'c',
    '.hpp': 'cpp',
    '.java': 'java',
    '.kt': 'kotlin',
    '.kts': 'kotlin',
    '.go': 'go',
    '.rs': 'rust',
    '.php': 'php',
    '.swift': 'swift',
    '.dart': 'dart',
    '.lua': 'lua',
    '.sql': 'sql',
    '.sh': 'shell',
    '.bash': 'shell',
    '.zsh': 'shell',
    '.ps1': 'powershell',
    '.bat': 'batch',
    '.dockerfile': 'dockerfile',
    '.gitignore': 'gitignore'
  };

  const isFileAllowed = (fileName: string): boolean => {
    const extension = '.' + fileName.split('.').pop()?.toLowerCase();
    return ALLOWED_EXTENSIONS.has(extension);
  };

  const detectLanguageFromExtension = (fileName: string): string | null => {
    const extension = '.' + fileName.split('.').pop()?.toLowerCase();
    return EXTENSION_TO_LANGUAGE[extension] || null;
  };

  const isBinaryFile = async (file: File): Promise<boolean> => {
    try {
      const content = await file.text();
      return content.includes('\u0000');
    } catch {
      return true;
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLTextAreaElement>) => {
    e.preventDefault();
    if (e.dataTransfer.types.includes('Files')) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLTextAreaElement>) => {
    e.preventDefault();
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragging(false);
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLTextAreaElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    
    if (files.length > 0) {
      const file = files[0];
      
      // Check file size (1MB limit)
      if (file.size > 1 * 1024 * 1024) {
        setDragError(true);
        setError("Размер файла превышает 1 МБ");
        setTimeout(() => {
          setDragError(false);
        }, 2000);
        return;
      }
      
      // Check if file is allowed by extension
      if (!isFileAllowed(file.name)) {
        setDragError(true);
        setError("Поддерживаются только файлы с исходным кодом и текстовые файлы");
        setTimeout(() => {
          setDragError(false);
        }, 2000);
        return;
      }
      
      // Check if file is binary
      const isBinary = await isBinaryFile(file);
      if (isBinary) {
        setDragError(true);
        setError("Бинарные файлы не поддерживаются");
        setTimeout(() => {
          setDragError(false);
        }, 2000);
        return;
      }

      // File is valid, show success animation
      setDragSuccess(true);
      
      try {
        const text = await file.text();
        if (text) {
          setContent(text);
          setTitle(file.name);
          const detected = detectLanguageFromExtension(file.name);
          if (detected) {
            setLanguage(detected);
            setLanguageManuallyChosen(true);
          }
          setError(null);
          
          // Clear success animation after delay
          setTimeout(() => {
            setDragSuccess(false);
          }, 500);
        }
      } catch (error) {
        setDragError(true);
        setError("Ошибка чтения файла");
        setTimeout(() => {
          setDragError(false);
        }, 2000);
      }
    }
  };

  // Handle drag end on window
  useEffect(() => {
    const handleDragEnd = () => {
      setIsDragging(false);
    };
    
    window.addEventListener('dragend', handleDragEnd);
    return () => {
      window.removeEventListener('dragend', handleDragEnd);
    };
  }, []);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      
      // Check file size (1MB limit)
      if (file.size > 1 * 1024 * 1024) {
        setError("Размер файла превышает 1 МБ");
        return;
      }
      
      // Check if file is allowed by extension
      if (!isFileAllowed(file.name)) {
        setError("Поддерживаются только файлы с исходным кодом и текстовые файлы");
        return;
      }
      
      // Check if file is binary
      const isBinary = await isBinaryFile(file);
      if (isBinary) {
        setError("Бинарные файлы не поддерживаются");
        return;
      }

      try {
        const text = await file.text();
        if (text) {
          setContent(text);
          setTitle(file.name);
          const detected = detectLanguageFromExtension(file.name);
          if (detected) {
            setLanguage(detected);
            setLanguageManuallyChosen(true);
          }
          setError(null);
        }
      } catch (error) {
        setError("Ошибка чтения файла");
      }
    }
  };

  const handleAutoDetect = () => {
    if (!content.trim()) return;
    const detected = autoDetectLanguage(content);
    setLanguage(detected);
    setLanguageManuallyChosen(true);
  };

  const submitSnippet = async () => {
    if (isSubmitting) return;
    if (!content.trim()) {
      setError("Код пустой — вставьте или напишите хотя бы одну строку.");
      setMode("write");
      textareaRef.current?.focus();
      return;
    }

    setError(null);
    setIsSubmitting(true);

    if (author.trim()) {
      window.localStorage.setItem("duskdrop_author_name", author.trim());
    }

    try {
      const res = await fetch("/api/snippets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          language,
          ttl,
          author: author.trim(),
          title: title.trim(),
          isUnlisted: burnAfterRead ? true : isUnlisted,
          burnAfterRead,
          password: password.trim() || null,
        }),
      });

     const data = (await res.json()) as {
  ok?: boolean;
  slug?: string;
  error?: string;
  deleteToken?: string;
  editToken?: string;
  delete_token?: string;
  edit_token?: string;
};


      if (!res.ok || !data.ok) {
        setError((data as any).error || "Не удалось создать ссылку.");
        setIsSubmitting(false);
        return;
      }

      // Save to localStorage for history
      const snippetMetadata = {
        slug: (data as any).slug,
        title: title.trim() || (data as any).slug,
        language,
        createdAt: Math.floor(Date.now() / 1000),
        expiresAt: ttl === "on_read" ? Date.now() / 1000 + 24 * 60 * 60 : Date.now() / 1000 + TTL_SECONDS_MAP[ttl],
        url: `/${(data as any).slug}`,
        deleteToken: (data as any).deleteToken,
      };

      // Get existing snippets or create new array
      const existingSnippets = JSON.parse(localStorage.getItem("duskdrop_my_snippets") || "[]");
      
      // Add new snippet and remove expired ones
      const updatedSnippets = [
        snippetMetadata,
        ...existingSnippets.filter((s: any) => s.expiresAt > Date.now() / 1000)
      ].slice(0, 50); // Keep last 50 snippets

      localStorage.setItem("duskdrop_my_snippets", JSON.stringify(updatedSnippets));

      const query = (data as any).burnAfterRead
        ? "?created=1&burn=1"
        : "?created=1";
      router.push(`/${(data as any).slug}${query}`);
    } catch {
      setError("Сетевая ошибка при сохранении. Попробуйте ещё раз.");
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      void submitSnippet();
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;

      if (start === end && !e.shiftKey) {
        const nextVal =
          content.substring(0, start) + "  " + content.substring(end);
        setContent(nextVal);
        requestAnimationFrame(() => {
          el.selectionStart = el.selectionEnd = start + 2;
        });
      } else {
        // Multi-line indent / outdent
        const lineStart = content.lastIndexOf("\n", start - 1) + 1;
        const selectedBlock = content.substring(lineStart, end);
        const lines = selectedBlock.split("\n");
        const transformed = lines.map((ln) => {
          if (e.shiftKey) {
            return ln.startsWith("  ")
              ? ln.slice(2)
              : ln.startsWith("\t")
              ? ln.slice(1)
              : ln;
          }
          return "  " + ln;
        });
        const joined = transformed.join("\n");
        const nextVal =
          content.substring(0, lineStart) + joined + content.substring(end);
        setContent(nextVal);
        requestAnimationFrame(() => {
          el.selectionStart = lineStart;
          el.selectionEnd = lineStart + joined.length;
        });
      }
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void submitSnippet();
      }}
      className="space-y-4"
      data-syntax-theme={theme}
    >
      {/* IDE Window Card */}
      <div 
        className={`overflow-hidden rounded-2xl border transition-all duration-200 ${
          isDragging 
            ? "border-blue-500/50 ring-2 ring-blue-500/30 scale-[1.005]" 
            : dragSuccess
            ? "border-emerald-500/50 ring-2 ring-emerald-500/30"
            : dragError
            ? "border-rose-500/50 ring-2 ring-rose-500/30 animate-shake"
            : "border-white/[0.09]"
        } bg-[#0f131a] shadow-[0_28px_70px_-16px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.06)]`}
      >
        {/* Drag and Drop Overlay */}
        {isDragging && (
          <div className="absolute inset-0 z-10 pointer-events-none transition-opacity duration-150">
            <div className="flex items-center justify-center bg-black/40 backdrop-blur-md">
              <div className="text-center pointer-events-none">
                <div className="mb-4 flex justify-center">
                  <Upload className="h-12 w-12 text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2 pointer-events-none">
                  Отпустите файл, чтобы загрузить код
                </h3>
                <p className="text-sm text-[#8b949e] pointer-events-none">
                  Поддерживаются любые текстовые файлы с кодом
                </p>
              </div>
            </div>
          </div>
        )}
        {/* Top Window Chrome */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#151b24] px-4 py-2.5">
          {/* Left: macOS Dots + Filename Input */}
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="flex shrink-0 items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-[#ff5f56]/90 ring-1 ring-black/20" />
              <span className="h-3 w-3 rounded-full bg-[#ffbd2e]/90 ring-1 ring-black/20" />
              <span className="h-3 w-3 rounded-full bg-[#27c93f]/90 ring-1 ring-black/20" />
            </div>

            <div className="flex min-w-[160px] max-w-xs flex-1 items-center gap-2 rounded-lg border border-white/[0.07] bg-[#0b0e14]/70 px-2.5 py-1 focus-within:border-blue-500/50">
              <FileCode className="h-3.5 w-3.5 shrink-0 text-[#8b949e]" />
              <input
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder={`duskdrop.${langConfig.ext} (необязательно)`}
                className="w-full bg-transparent font-mono-code text-xs text-[#e6edf3] placeholder-[#596370] focus:outline-none"
              />
            </div>
          </div>

          {/* Right: Mode Switcher + Quick Tools */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Write / Preview Segmented Toggle */}
            <div className="inline-flex rounded-lg border border-white/[0.08] bg-[#0b0e14]/80 p-0.5">
              <button
                type="button"
                onClick={() => setMode("write")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  mode === "write"
                    ? "bg-[#1e2634] text-white shadow-xs"
                    : "text-[#8b949e] hover:text-[#e6edf3]"
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                Редактор
              </button>
              <button
                type="button"
                onClick={() => setMode("preview")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  mode === "preview"
                    ? "bg-[#1e2634] text-white shadow-xs"
                    : "text-[#8b949e] hover:text-[#e6edf3]"
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                Предпросмотр
              </button>
            </div>

            {/* Syntax Theme Selector */}
            <div className="hidden items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#0b0e14]/80 px-2.5 py-1 sm:inline-flex">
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

            {/* Sample / Paste / Clear Actions */}
            {!content ? (
              <button
                type="button"
                onClick={handleInsertSample}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/25 bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-300 transition hover:bg-blue-500/20"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Пример
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePasteFromClipboard}
                  title="Вставить из буфера обмена"
                  className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-xs font-medium text-[#c9d1d9] transition hover:bg-white/[0.08] hover:text-white"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Вставить</span>
                </button>
                <button
                  type="button"
                  onClick={handleAutoDetect}
                  title="Автоматически определить язык по коду"
                  className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-xs font-medium text-[#c9d1d9] transition hover:bg-white/[0.08]"
                >
                  <Wand2 className="h-3.5 w-3.5 text-purple-400" />
                  <span className="hidden md:inline">Авто-язык</span>
                </button>
                <button
                  type="button"
                  onClick={handleClearEditor}
                  title="Очистить редактор"
                  className="inline-flex items-center rounded-lg border border-white/[0.08] bg-white/[0.03] p-1.5 text-[#8b949e] transition hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* File Upload Button */}
            <div className="relative">
              <input
                type="file"
                id="file-upload"
                accept=".txt,.md,.csv,.log,.toml,.ini,.env,.html,.htm,.css,.scss,.less,.json,.xml,.yaml,.yml,.js,.jsx,.ts,.tsx,.py,.rb,.cs,.cpp,.c,.h,.hpp,.java,.kt,.kts,.go,.rs,.php,.swift,.dart,.lua,.sql,.sh,.bash,.zsh,.ps1,.bat,.dockerfile,.gitignore"
                onChange={handleFileSelect}
                className="hidden"
              />
              <label
                htmlFor="file-upload"
                className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-xs font-medium text-[#c9d1d9] transition hover:bg-white/[0.08] hover:text-white cursor-pointer"
                title="Загрузить файл"
              >
                <FolderOpen className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Файл</span>
              </label>
            </div>
          </div>
        </div>

        {/* Editor or Highlighted Preview Surface */}
        {mode === "write" ? (
          <div className="syntax-surface relative flex h-[370px] w-full">
            {/* Synchronized Line Numbers Gutter */}
            <div
              ref={gutterRef}
              aria-hidden="true"
              className="syntax-gutter w-13 shrink-0 select-none overflow-hidden border-r border-white/[0.06] bg-black/15 py-4 pr-3 text-right font-mono-code text-[13px] leading-[1.65] tabular-nums"
            >
              {Array.from({ length: lineCount }, (_, idx) => (
                <div key={idx}>{idx + 1}</div>
              ))}
            </div>

            <textarea
              ref={textareaRef}
              name="content"
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                if (error) setError(null);
              }}
              onPaste={(e) => {
                if (!content.trim() && !languageManuallyChosen) {
                  const pasted = e.clipboardData.getData("text");
                  if (pasted && pasted.length > 20) {
                    const detected = autoDetectLanguage(pasted);
                    if (detected !== "plaintext") {
                      setLanguage(detected);
                    }
                  }
                }
              }}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onScroll={handleScrollSync}
              onKeyDown={handleKeyDown}
              placeholder="Вставьте код сюда… (Tab — отступ, Ctrl+Enter — получить ссылку)"
              spellCheck={false}
              autoFocus
              className={`h-full w-full flex-1 resize-none bg-transparent px-4 py-4 font-mono-code text-[13.5px] leading-[1.65] text-[#e6edf3] placeholder-[#525b68] focus:outline-none ${
                isDragging ? 'border-2 border-blue-500/50' : ''
              }`}
            />
          </div>
        ) : (
          <div className="syntax-surface h-[370px] w-full overflow-auto py-4">
            <table className="w-full border-collapse font-mono-code text-[13.5px] leading-[1.65]">
              <tbody>
                {previewLines.map((lineHtml, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.025]">
                    <td className="syntax-gutter w-13 shrink-0 select-none border-r border-white/[0.06] pr-3 text-right tabular-nums">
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
        )}

        {/* Bottom Editor Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] bg-[#121720] px-4 py-2 text-[11.5px] text-[#8b949e]">
          <div className="flex items-center gap-3 tabular-nums">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#c9d1d9]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: langConfig.dotColor }}
              />
              {langConfig.label}
            </span>
            <span>·</span>
            <span>
              {lineCount}{" "}
              {pluralizeRu(lineCount, ["строка", "строки", "строк"])}
            </span>
            <span>·</span>
            <span>{formatByteSize(content)}</span>
          </div>

          <div className="flex items-center gap-2 sm:flex">
            <kbd className="rounded border border-white/12 bg-white/[0.04] px-1.5 py-0.5 font-mono-code text-[10.5px] text-[#c9d1d9]">
              Tab
            </kbd>
            <span>отступ</span>
            <span className="text-white/20">|</span>
            <kbd className="rounded border border-white/12 bg-white/[0.04] px-1.5 py-0.5 font-mono-code text-[10.5px] text-[#c9d1d9]">
              Ctrl + Enter
            </kbd>
            <span>получить ссылку</span>
          </div>

          {/* Word Wrap Toggle */}
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={wordWrap}
                onChange={(e) => setWordWrap(e.target.checked)}
                className="sr-only"
              />
              <span className="text-xs text-[#8b949e]">
                Перенос строк
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Validation Error Banner */}
      {error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Metadata & Action Control Deck */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#0f131a]/95 p-4 shadow-[0_16px_40px_-16px_rgba(0,0,0,0.6)]">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
          {/* Language Select */}
          <div className="lg:col-span-3">
            <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#8b949e] uppercase">
              <Code2 className="h-3.5 w-3.5 text-blue-400" />
              Подсветка языка
            </label>
            <div className="relative">
              <select
                name="language"
                value={language}
                onChange={(e) => {
                  setLanguage(e.target.value);
                  setLanguageManuallyChosen(true);
                }}
                className="w-full cursor-pointer appearance-none rounded-xl border border-white/10 bg-[#151b24] px-3.5 py-2.5 text-sm font-medium text-[#e6edf3] transition hover:border-white/20 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/20 focus:outline-none"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.id} value={l.id} className="bg-[#151b24]">
                    {l.label} (.{l.ext})
                  </option>
                ))}
              </select>
              <span
                className="pointer-events-none absolute top-1/2 right-3.5 h-2.5 w-2.5 -translate-y-1/2 rounded-full"
                style={{ backgroundColor: langConfig.dotColor }}
              />
            </div>
          </div>

          {/* TTL Select */}
          <div className="lg:col-span-3">
            <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#8b949e] uppercase">
              <Clock className="h-3.5 w-3.5 text-purple-400" />
              Срок хранения
            </label>
            <select
              name="ttl"
              value={ttl}
              onChange={(e) => {
                const newTtl = e.target.value;
                setTtl(newTtl);
                if (newTtl === "on_read") {
                  setBurnAfterRead(true);
                }
              }}
              className="w-full cursor-pointer rounded-xl border border-white/10 bg-[#151b24] px-3.5 py-2.5 text-sm font-medium text-[#e6edf3] transition hover:border-white/20 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/20 focus:outline-none"
            >
              {TTL_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-[#151b24]">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Author Input */}
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#8b949e] uppercase">
              <User className="h-3.5 w-3.5 text-emerald-400" />
              Автор
            </label>
            <input
              type="text"
              name="author"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Ваше имя (необязательно)"
              maxLength={60}
              className="w-full rounded-xl border border-white/10 bg-[#151b24] px-3.5 py-2.5 text-sm text-[#e6edf3] placeholder-[#5c6573] transition hover:border-white/20 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/20 focus:outline-none"
            />
          </div>

          {/* Password Input */}
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#8b949e] uppercase">
              <Lock className="h-3.5 w-3.5 text-yellow-400" />
              Пароль (необязательно)
            </label>
            <input
              type="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Защитить паролем"
              maxLength={100}
              className="w-full rounded-xl border border-white/10 bg-[#151b24] px-3.5 py-2.5 text-sm text-[#e6edf3] placeholder-[#5c6573] transition hover:border-white/20 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/20 focus:outline-none"
            />
          </div>

          {/* Submit CTA Button */}
          <div className="sm:col-span-2 lg:col-span-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="group relative flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-gradient-to-b from-[#3fb950] to-[#2ea043] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_22px_rgba(46,160,67,0.38),inset_0_1px_0_rgba(255,255,255,0.25)] transition hover:brightness-110 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Создаём ссылку…</span>
                </>
              ) : (
                <>
                  <span>Получить ссылку</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Privacy & Self-Destruct Toggles Row */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsUnlisted((v) => !v)}
              disabled={burnAfterRead}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                isUnlisted || burnAfterRead
                  ? "border-blue-500/35 bg-blue-500/12 text-blue-300"
                  : "border-white/[0.08] bg-white/[0.02] text-[#8b949e] hover:border-white/15 hover:text-[#c9d1d9]"
              }`}
            >
              <EyeOff className="h-3.5 w-3.5" />
              <span>Скрыть из общей ленты</span>
            </button>

            <button
              type="button"
              onClick={() => setBurnAfterRead((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                burnAfterRead
                  ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                  : "border-white/[0.08] bg-white/[0.02] text-[#8b949e] hover:border-white/15 hover:text-[#c9d1d9]"
              }`}
            >
              <Flame className="h-3.5 w-3.5" />
              <span>Одноразовая ссылка</span>
            </button>
          </div>

          <span className="text-xs text-[#6e7681]">
            {burnAfterRead
              ? ttl === "on_read"
                ? "Сниппет удалится сразу после первого открытия"
                : "Сниппет удалится после первого открытия или через выбранный срок"
              : "Автоматическое удаление из БД по истечении выбранного срока"}
          </span>
        </div>
      </div>
    </form>
  );
}
