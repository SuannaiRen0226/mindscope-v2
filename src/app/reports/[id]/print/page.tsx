// MindScope V2.0 — dedicated print view (Stage 4).
// Server-rendered, no JavaScript: the same content the PDF exporter
// renders. Print via the browser, or download the server PDF from the
// result page.
import { notFound, forbidden } from "next/navigation";
import PrintReport, { PRINT_CSS } from "@/components/PrintReport";
import PrintButton from "@/components/PrintButton";
import { loadResultView } from "@/lib/result-view";

export default async function PrintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { view, status } = await loadResultView(id);
  if (status === 404) notFound();
  if (status === 403 || !view) forbidden();
  return (
    <main>
      <style>{PRINT_CSS}</style>
      <div className="no-print" style={{ marginBottom: 12 }}>
        <PrintButton />
      </div>
      <PrintReport view={view} />
    </main>
  );
}
