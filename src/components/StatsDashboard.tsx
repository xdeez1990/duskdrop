"use client";

import { useCallback, useEffect, useState } from "react";
import { BarChart3, Code, Eye, Users, TrendingUp } from "lucide-react";

interface StatsOverview {
  totalSnippets: number;
  totalViews: number;
  totalUsers: number;
  activeSnippets: number;
  avgSnippetSize: number;
}

interface StatsData {
  overview: StatsOverview;
  languages: Array<{ language: string; count: number; totalViews: number; avgSize: number }>;
  users: Array<{ author: string; snippetCount: number; totalViews: number; mostPopularLanguage: string }>;
  activity: Array<{ date: string; snippetsCreated: number; views: number }>;
  topViewed: Array<{ id: number; slug: string; title: string | null; language: string; views: number; createdAt: string }>;
}

export function StatsDashboard() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch("/api/stats");
      const data = await res.json();
      
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to load stats");
      }
      
      setStats(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="rounded-xl border border-white/[0.08] bg-[#0f131a] p-4">
              <div className="h-6 w-6 bg-white/[0.05] rounded animate-pulse mb-2" />
              <div className="h-4 w-20 bg-white/[0.05] rounded animate-pulse mb-1" />
              <div className="h-8 w-12 bg-white/[0.05] rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-center">
        <BarChart3 className="h-8 w-8 text-rose-400 mx-auto mb-2" />
        <p className="text-rose-200">Ошибка загрузки статистики: {error}</p>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<Code className="h-5 w-5" />}
          title="Всего сниппетов"
          value={stats.overview.totalSnippets}
          color="text-blue-400"
        />
        <StatCard
          icon={<Eye className="h-5 w-5" />}
          title="Просмотры"
          value={stats.overview.totalViews}
          color="text-green-400"
        />
        <StatCard
          icon={<Users className="h-5 w-5" />}
          title="Авторы"
          value={stats.overview.totalUsers}
          color="text-purple-400"
        />
        <StatCard
          icon={<TrendingUp className="h-5 w-5" />}
          title="Активных"
          value={stats.overview.activeSnippets}
          color="text-amber-400"
        />
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  title: string;
  value: number;
  color: string;
}

function StatCard({ icon, title, value, color }: StatCardProps) {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#0f131a] p-4">
      <div className="flex items-center justify-between mb-2">
        <div className={`p-1.5 rounded-lg bg-white/[0.05] ${color}`}>
          {icon}
        </div>
      </div>
      <h3 className="text-sm font-medium text-[#8b949e] mb-1">{title}</h3>
      <p className="text-2xl font-bold text-white">{value.toLocaleString()}</p>
    </div>
  );
}