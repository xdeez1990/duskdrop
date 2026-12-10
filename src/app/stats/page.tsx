import { StatsDashboard } from "@/components/StatsDashboard";

export default function StatsPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Статистика Duskdrop
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#8b949e]">
          Общая информация о работе сервиса, популярные языки и активные авторы
        </p>
      </div>

      <StatsDashboard />
    </div>
  );
}