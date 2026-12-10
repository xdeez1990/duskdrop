import { UserProfile } from "@/components/UserProfile";

export default function UserPage({
  params,
}: {
  params: { username: string };
}) {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Профиль @{params.username}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#8b949e]">
          Просмотр сниппетов и статистики пользователя
        </p>
      </div>

      <UserProfile username={params.username} />
    </div>
  );
}