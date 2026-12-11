import { getDb } from "@/db";
import { getActorIdentity } from "@/lib/auth";
import { getActorFavoriteTestIds, listPublishedTests } from "@/lib/queries";
import { TestsCatalogClient } from "@/components/TestsCatalogClient";

export const dynamic = "force-dynamic";

export default async function TestsPage() {
  const db = await getDb();
  const actor = await getActorIdentity();
  const [tests, favoriteIds] = await Promise.all([
    listPublishedTests(db),
    getActorFavoriteTestIds(db, actor),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-8 border-b border-slate-200 pb-6">
        <h1 className="text-2xl font-bold text-navy-900 sm:text-3xl">
          测评中心
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          专注打造三大深度专业评估模块。开始任何评估前，均会完整呈现该评估的理论基础、适用边界与数据隐私告知。
        </p>
      </div>

      <TestsCatalogClient tests={tests} initialFavoriteIds={favoriteIds} />
    </div>
  );
}
