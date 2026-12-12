"use client";

import { useCallback, useEffect, useState } from "react";
import { User, Eye, Code } from "lucide-react";
import Link from "next/link";
import { getLanguageConfig } from "@/lib/constants";

// ============================================================
// ТИПЫ ДЛЯ ОТВЕТОВ API
// ============================================================

/** Универсальная обёртка ответа Duskdrop API */
interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

interface UserSnippets {
  slug: string;
  title: string | null;
  language: string;
  views: number;
  createdAt: string;
}

interface UserProfileData {
  author: string;
  snippetCount: number;
  totalViews: number;
  mostPopularLanguage: string;
  snippets: UserSnippets[];
}

interface UserProfileProps {
  username: string;
}

export function UserProfile({ username }: UserProfileProps) {
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUserProfile = useCallback(async () => {
    try {
      const res = await fetch(`/api/users/${encodeURIComponent(username)}`);
      
      // ✅ Приводим тип ответа через generic-интерфейс
      const json = (await res.json()) as ApiResponse<UserProfileData>;
      
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || "Failed to load profile");
      }
      
      setProfile(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    fetchUserProfile();
  }, [fetchUserProfile]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-32 bg-white/[0.05] rounded-xl animate-pulse" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 bg-white/[0.05] rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-center">
        <User className="h-8 w-8 text-rose-400 mx-auto mb-2" />
        <p className="text-rose-200">Ошибка загрузки профиля: {error}</p>
      </div>
    );
  }

  if (!profile) return null;

  const langConfig = getLanguageConfig(profile.mostPopularLanguage);

  return (
    <div className="space-y-8">
      {/* Profile Header */}
      <div className="rounded-xl border border-white/[0.08] bg-[#0f131a] p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20">
            <User className="h-8 w-8 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">@{profile.author}</h1>
            <p className="text-sm text-[#8b949e]">
              Активный разработчик и автор сниппетов
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            icon={<Code className="h-5 w-5" />}
            title="Сниппетов"
            value={profile.snippetCount}
          />
          <StatCard
            icon={<Eye className="h-5 w-5" />}
            title="Просмотры"
            value={profile.totalViews}
          />
          <StatCard
            icon={<Code className="h-5 w-5" />}
            title="Популярный язык"
            value={langConfig.label}
            color="text-purple-400"
          />
        </div>
      </div>

      {/* Recent Snippets */}
      <div>
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#8b949e]">
            <Code className="h-4 w-4" />
          </div>
          <h2 className="text-sm font-semibold tracking-tight text-[#e6edf3]">
            Последние сниппеты
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {profile.snippets.slice(0, 10).map((snippet) => {
            const snippetLangConfig = getLanguageConfig(snippet.language);
            return (
              <Link
                key={snippet.slug}
                href={`/${snippet.slug}`}
                className="group rounded-xl border border-white/[0.08] bg-[#0f131a] p-4 transition hover:border-blue-500/40"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-white group-hover:text-blue-300 truncate">
                      {snippet.title || `duskdrop-${snippet.slug}.${snippetLangConfig.ext}`}
                    </h3>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold bg-blue-500/20 text-blue-300">
                        {snippetLangConfig.label}
                      </span>
                      <span className="text-xs text-[#6e7681]">
                        {new Date(snippet.createdAt).toLocaleDateString("ru-RU")}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#6e7681]">
                    <Eye className="h-3 w-3" />
                    {snippet.views}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  title: string;
  value: string | number;
  color?: string;
}

function StatCard({ icon, title, value, color = "text-white" }: StatCardProps) {
  return (
    <div className="text-center">
      <div className="flex items-center justify-center gap-2 mb-2">
        {icon}
        <span className={`text-lg font-bold ${color}`}>{value}</span>
      </div>
      <span className="text-xs text-[#6e7681]">{title}</span>
    </div>
  );
}