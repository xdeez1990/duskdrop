import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import cpp from "highlight.js/lib/languages/cpp";
import css from "highlight.js/lib/languages/css";
import dockerfile from "highlight.js/lib/languages/dockerfile";
import go from "highlight.js/lib/languages/go";
import java from "highlight.js/lib/languages/java";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import kotlin from "highlight.js/lib/languages/kotlin";
import lua from "highlight.js/lib/languages/lua";
import markdown from "highlight.js/lib/languages/markdown";
import php from "highlight.js/lib/languages/php";
import plaintext from "highlight.js/lib/languages/plaintext";
import powershell from "highlight.js/lib/languages/powershell";
import python from "highlight.js/lib/languages/python";
import ruby from "highlight.js/lib/languages/ruby";
import rust from "highlight.js/lib/languages/rust";
import scss from "highlight.js/lib/languages/scss";
import sql from "highlight.js/lib/languages/sql";
import swift from "highlight.js/lib/languages/swift";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";
import yaml from "highlight.js/lib/languages/yaml";

let initialized = false;

function ensureInitialized() {
  if (initialized) return;
  hljs.registerLanguage("typescript", typescript);
  hljs.registerLanguage("javascript", javascript);
  hljs.registerLanguage("python", python);
  hljs.registerLanguage("ruby", ruby);
  hljs.registerLanguage("rust", rust);
  hljs.registerLanguage("html", xml);
  hljs.registerLanguage("xml", xml);
  hljs.registerLanguage("css", css);
  hljs.registerLanguage("scss", scss);
  hljs.registerLanguage("json", json);
  hljs.registerLanguage("sql", sql);
  hljs.registerLanguage("go", go);
  hljs.registerLanguage("java", java);
  hljs.registerLanguage("cpp", cpp);
  hljs.registerLanguage("bash", bash);
  hljs.registerLanguage("php", php);
  hljs.registerLanguage("kotlin", kotlin);
  hljs.registerLanguage("swift", swift);
  hljs.registerLanguage("yaml", yaml);
  hljs.registerLanguage("dockerfile", dockerfile);
  hljs.registerLanguage("markdown", markdown);
  hljs.registerLanguage("powershell", powershell);
  hljs.registerLanguage("lua", lua);
  hljs.registerLanguage("plaintext", plaintext);
  initialized = true;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Splits highlight.js HTML output into individual lines while keeping
 * open <span class="..."> tags balanced across line breaks.
 */
export function splitHighlightedHtmlByLine(html: string): string[] {
  const rawLines = html.split("\n");
  const openTags: string[] = [];
  const result: string[] = [];
  const tagRegex = /<\/?span[^>]*>/g;

  for (const rawLine of rawLines) {
    const prefix = openTags.join("");
    let match: RegExpExecArray | null;
    tagRegex.lastIndex = 0;

    while ((match = tagRegex.exec(rawLine)) !== null) {
      const tag = match[0];
      if (tag.startsWith("</")) {
        openTags.pop();
      } else {
        openTags.push(tag);
      }
    }

    const suffix = "</span>".repeat(openTags.length);
    result.push(prefix + rawLine + suffix);
  }

  return result;
}

export function highlightCodeToLines(code: string, language?: string | null): string[] {
  ensureInitialized();
  const normalized = code.replace(/\r\n/g, "\n");
  const lang = (language || "plaintext").toLowerCase();

  try {
    if (lang !== "plaintext" && hljs.getLanguage(lang)) {
      const highlighted = hljs.highlight(normalized, {
        language: lang,
        ignoreIllegals: true,
      }).value;
      return splitHighlightedHtmlByLine(highlighted);
    }
  } catch {
    // Fallback to escaped plain lines
  }

  return normalized.split("\n").map((line) => escapeHtml(line));
}

export function autoDetectLanguage(code: string): string {
  ensureInitialized();
  const sample = code.slice(0, 4000).trim();
  if (!sample) return "plaintext";

  try {
    const res = hljs.highlightAuto(sample, [
      "typescript",
      "javascript",
      "python",
      "ruby",
      "rust",
      "html",
      "css",
      "scss",
      "json",
      "sql",
      "go",
      "java",
      "cpp",
      "bash",
      "php",
      "kotlin",
      "swift",
      "yaml",
      "dockerfile",
      "markdown",
      "powershell",
      "lua",
    ]);
    if (res.language && res.relevance >= 4) {
      return res.language === "xml" ? "html" : res.language;
    }
  } catch {
    // ignore
  }
  return "plaintext";
}
