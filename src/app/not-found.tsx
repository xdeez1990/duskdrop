import { FileQuestion, Plus } from "lucide-react";
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="mx-auto my-12 max-w-lg rounded-2xl border border-white/[0.08] bg-[#0f131a] p-8 text-center shadow-[0_24px_64px_-16px_rgba(0,0,0,0.75)]">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-[#8b949e]">
        <FileQuestion className="h-7 w-7" />
      </div>
      <span className="inline-block rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono-code text-xs text-[#8b949e]">
        Ошибка 404
      </span>
      <h1 className="mt-3 text-xl font-bold text-white">Страница не найдена</h1>
      <p className="mt-2 text-sm leading-relaxed text-[#8b949e]">
        Запрошенный адрес не существует или ссылка уже была удалена.
      </p>
      <div className="mt-6 flex justify-center">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-gradient-to-b from-[#3fb950] to-[#2ea043] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(46,160,67,0.35)] transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          На главную Duskdrop
        </Link>
      </div>
    </div>
  );
}
