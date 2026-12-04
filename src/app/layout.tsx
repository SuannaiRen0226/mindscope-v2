import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import ThemeToggle from "@/components/ThemeToggle";

export const metadata: Metadata = {
  title: "MindScope · 心智视界 V2.0",
  description: "科学测评平台：13 套心理测评，匿名作答，确定性计分，不编造信效度与常模。",
};

// Applied before first paint so the saved theme never flashes.
const THEME_INIT_SCRIPT = `(function(){try{var c=localStorage.getItem("ms-theme")||"system";var d=c==="system"?window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light":c;document.documentElement.setAttribute("data-theme",d);}catch(e){document.documentElement.setAttribute("data-theme","light");}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <header
          className="no-print"
          style={{ borderBottom: "1px solid var(--line)", background: "var(--surface)" }}
        >
          <div
            className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3"
            style={{ maxWidth: 1080 }}
          >
            <Link
              href="/"
              style={{ color: "var(--navy)", fontWeight: 800, fontSize: 18, textDecoration: "none" }}
            >
              MindScope · 心智视界
            </Link>
            <nav aria-label="主导航" className="flex flex-wrap items-center gap-1 text-sm">
              <Link className="btn" href="/tests" style={{ border: "none", padding: "6px 10px" }}>
                测试中心
              </Link>
              <Link className="btn" href="/evidence" style={{ border: "none", padding: "6px 10px" }}>
                科学依据
              </Link>
              <Link className="btn" href="/account" style={{ border: "none", padding: "6px 10px" }}>
                个人中心
              </Link>
              <Link className="btn" href="/about" style={{ border: "none", padding: "6px 10px" }}>
                关于
              </Link>
            </nav>
            <div style={{ marginLeft: "auto" }}>
              <ThemeToggle />
            </div>
          </div>
        </header>
        <main className="mx-auto w-full px-4 py-6" style={{ maxWidth: 1080 }}>
          {children}
        </main>
        <footer className="no-print mx-auto w-full px-4 pb-8 pt-2" style={{ maxWidth: 1080 }}>
          <p className="muted" style={{ fontSize: 13, lineHeight: 1.7 }}>
            MindScope V2.0 · 匿名作答，无需登录；作答仅用于当场计分。未建立常模的测评不展示百分位与 IQ；
            未经验证的信效度数据一律标注「暂无经过验证的数据」，不编造。
          </p>
        </footer>
      </body>
    </html>
  );
}
