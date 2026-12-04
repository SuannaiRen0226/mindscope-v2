// MindScope V2.0 — GET /api/tests/[slug] : test detail for the detail page
// and the science page (dimensions, evidence, blueprint, references).
// No reliability / validity / norm figures are invented: fields the bank
// does not have verified data for read "暂无经过验证的数据".
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { loadBank } from "@/lib/bank";
import { jsonError } from "@/lib/api";

const EVIDENCE_ITEMS = [
  { key: "theoryBasis", label: "理论依据" },
  { key: "researchBasis", label: "研究基础" },
  { key: "contentReview", label: "内容审查" },
  { key: "ageApplicability", label: "适用年龄" },
  { key: "reliability", label: "信度" },
  { key: "validity", label: "效度" },
  { key: "norms", label: "常模" },
] as const;

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const bank = await loadBank(slug);
  if (!bank) return jsonError(404, `未找到测评：${slug}`);
  const version = await db.testVersion.findFirst({
    where: { test: { slug }, status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    include: { evidence: true, references: { orderBy: { year: "desc" } } },
  });
  if (!version) return jsonError(404, `未找到已发布版本：${slug}`);
  const ev = version.evidence[0];
  const evidence = ev
    ? EVIDENCE_ITEMS.map((item) => ({
        key: item.key,
        label: item.label,
        value: (ev as unknown as Record<string, unknown>)[item.key] as string,
        verified: item.key === "theoryBasis" ? ev.sourceTraceable : undefined,
      }))
    : [];
  return NextResponse.json({
    slug: bank.slug,
    category: bank.category,
    name: bank.name,
    enName: bank.enName,
    typeLabel: bank.typeLabel,
    evidenceTier: bank.evidenceTier,
    ageMin: bank.ageMin,
    minutes: bank.minutes,
    level: bank.level,
    version: bank.version,
    bankTotal: bank.questions.length,
    perSitting:
      bank.slug === "cognitive"
        ? { "COG-CLASSIC-48": 48, "COG-FORM-64": 64, "COG-FORM-80": 80 }
        : bank.questions.length,
    dimensions: bank.dimensions.map((d) => ({
      key: d.key,
      name: d.name,
      group: d.group,
      description: d.description,
      subConstructs: d.subConstructs,
      items: bank.questions.filter((q) => q.dimension === d.key).length,
    })),
    evidence,
    blueprint: ev ? (ev.blueprintJson as Record<string, unknown>) : null,
    authorization: ev?.authorization ?? "",
    translationVerified: ev?.translationVerified ?? false,
    references: version.references.map((r) => ({
      title: r.title,
      authors: r.authors,
      year: r.year,
      doi: r.doi,
      url: r.url,
      conclusion: r.conclusion,
    })),
  });
}
