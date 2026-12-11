"use client";

import { Printer } from "lucide-react";

export function PrintReportButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-navy-900 shadow-xs transition-colors hover:bg-mist-50"
    >
      <Printer className="h-4 w-4 text-mist-500" />
      <span>导出 PDF / 打印报告</span>
    </button>
  );
}
