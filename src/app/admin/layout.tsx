// MindScope V2.0 — /admin layout (Stage 5).
// Server-side RBAC: every admin page renders only after requireAdmin()
// passes. Unauthenticated users are sent to login; logged-in non-admins
// get a 403 page. The API routes enforce the same check independently.
import { redirect } from "next/navigation";
import Link from "next/link";
import { requireAdmin, AdminAuthError } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  try {
    await requireAdmin();
  } catch (e) {
    if (e instanceof AdminAuthError && e.status === 401) redirect("/account/login");
    return (
      <main>
        <h1>403 · 需要管理员权限</h1>
        <p className="muted">当前账号没有管理后台访问权限。如需管理权限，请联系已有的管理员使用提权脚本。</p>
        <p>
          <Link href="/">返回首页</Link>
        </p>
      </main>
    );
  }
  return (
    <div>
      <nav aria-label="管理后台导航" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <Link className="btn" href="/admin">总览</Link>
        <Link className="btn" href="/admin/tests">测评与题库</Link>
        <Link className="btn" href="/admin/evidence">证据库</Link>
        <Link className="btn" href="/admin/audit">操作审计</Link>
      </nav>
      {children}
    </div>
  );
}
