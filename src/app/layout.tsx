import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getCurrentUser } from "@/lib/auth";
import { APP_RELEASE_LABEL } from "@/lib/version";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: `MindScope（心智视界）${APP_RELEASE_LABEL} — 心理测评与个人认知分析平台`,
  description:
    "以心理学理论、心理测量学与确定性计分工程为基础的个人测评与认知分析系统，涵盖思维认知、MBTI 偏好探索、大五人格（IPIP-50）、双轨情商与 PHQ-9/GAD-7/PSS-10 情绪压力筛查。",
};

export const dynamic = "force-dynamic";

const THEME_INIT_SCRIPT = `(function(){try{var c=localStorage.getItem("mindscope_theme")||"system";var d=c==="system"?window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light":c;document.documentElement.setAttribute("data-theme",d);}catch(e){document.documentElement.setAttribute("data-theme","light");}})();`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let user = null;
  try {
    user = await getCurrentUser();
  } catch {
    user = null;
  }

  return (
    <html lang="zh-CN" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col bg-slate-50 font-sans text-navy-900 antialiased">
        <Navbar
          initialUser={
            user
              ? {
                  id: user.id,
                  email: user.email,
                  displayName: user.displayName,
                  role: user.role,
                }
              : null
          }
        />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
