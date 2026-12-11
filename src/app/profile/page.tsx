import { getDb } from "@/db";
import { getActorIdentity } from "@/lib/auth";
import {
  getActorFavoriteTestIds,
  listActorReports,
  listPublishedTests,
} from "@/lib/queries";
import { ProfileClient } from "@/components/ProfileClient";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const db = await getDb();
  const actor = await getActorIdentity();
  const [reports, favoriteIds, tests] = await Promise.all([
    listActorReports(db, actor),
    getActorFavoriteTestIds(db, actor),
    listPublishedTests(db),
  ]);

  const favoriteTests = tests
    .filter((t) => favoriteIds.includes(t.id))
    .map((t) => ({
      id: t.id,
      slug: t.slug,
      title: t.title,
      category: t.category,
    }));

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <header className="mb-8 border-b border-slate-200 pb-6">
        <h1 className="text-2xl font-bold text-navy-900 sm:text-3xl">
          个人中心与数据隐私控制
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          管理您的历史报告、多期评估结果变化曲线、收藏测试以及个人数据彻底销毁权限。
        </p>
      </header>

      <ProfileClient
        initialUser={actor.user}
        hasAnonSession={Boolean(actor.anonId)}
        initialReports={reports}
        favoriteTests={favoriteTests}
      />
    </div>
  );
}
