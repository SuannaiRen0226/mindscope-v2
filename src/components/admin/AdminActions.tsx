// MindScope V2.0 — admin version actions (Stage 5): clone / publish.
// Every call hits the server-guarded /api/admin endpoints; the server
// re-checks ADMIN + CSRF, so these buttons are convenience only.
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function VersionActions({
  versionId,
  status,
  slug,
}: {
  versionId: string;
  status: string;
  slug: string;
}) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function call(url: string, label: string) {
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch(url, { method: "POST" });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg(`${label}失败：${j.error ?? res.status}`);
      } else {
        setMsg(`${label}成功：${j.versionCode ?? ""}`);
        router.refresh();
      }
    } catch (e) {
      setMsg(`${label}失败：${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <span style={{ display: "inline-flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
      <button className="btn" disabled={busy} onClick={() => call(`/api/admin/versions/${versionId}/clone`, "克隆")}>
        克隆为新草稿
      </button>
      {status === "DRAFT" && (
        <button className="btn" disabled={busy} onClick={() => call(`/api/admin/versions/${versionId}/publish`, "发布")}>
          发布（先跑 linter 质检）
        </button>
      )}
      <a className="btn" href={`/admin/tests/${slug}?versionId=${versionId}`}>
        打开工作台
      </a>
      {msg && <span style={{ fontSize: 13 }}>{msg}</span>}
    </span>
  );
}
