export function Footer() {
  return (
    <footer className="mt-16 border-t border-white/[0.08] bg-[#0f131a]/95 py-8">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="text-center text-sm text-[#8b949e]">
            <p>© 2024 Duskdrop. Поделитесь кодом за пару секунд.</p>
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-[#8b949e]">
            <a
              href="https://github.com/yourusername/duskdrop"
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-white"
            >
              GitHub
            </a>
            <a
              href="/docs"
              className="transition hover:text-white"
            >
              Документация
            </a>
            <a
              href="/rules"
              className="transition hover:text-white"
            >
              Правила использования
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}