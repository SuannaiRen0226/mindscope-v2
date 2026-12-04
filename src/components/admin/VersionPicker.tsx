// MindScope V2.0 — version selector for the admin workbench (Stage 5).
"use client";

export function VersionPicker({
  slug,
  currentId,
  versions,
}: {
  slug: string;
  currentId: string;
  versions: { id: string; versionCode: string; status: string }[];
}) {
  return (
    <label>
      版本
      <select
        value={currentId}
        onChange={(e) => {
          window.location.href = `/admin/tests/${slug}?versionId=${e.target.value}`;
        }}
        style={{ marginLeft: 6 }}
      >
        {versions.map((v) => (
          <option key={v.id} value={v.id}>
            {v.versionCode}（{v.status}）
          </option>
        ))}
      </select>
    </label>
  );
}
