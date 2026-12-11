"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Compass, Menu, ShieldCheck, User, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";

interface NavbarUser {
  id: string;
  email: string;
  displayName: string;
  role: "user" | "admin";
}

interface NavbarProps {
  initialUser: NavbarUser | null;
}

const NAV_LINKS = [
  { href: "/", label: "首页" },
  { href: "/tests", label: "测试中心" },
  { href: "/reports", label: "测评报告" },
  { href: "/science", label: "科学依据" },
  { href: "/profile", label: "个人中心" },
  { href: "/about", label: "关于我们" },
];

export function Navbar({ initialUser }: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isTakeRoute = pathname.endsWith("/take");

  return (
    <header
      className={cn(
        "no-print sticky top-0 z-40 border-b border-slate-200/90 bg-white/90 backdrop-blur-md",
        isTakeRoute && "bg-white/95"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-navy-900 transition-opacity hover:opacity-85"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-white">
            <Compass className="h-4 w-4" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="text-base font-semibold tracking-tight text-navy-900">
              MindScope
            </span>
            <span className="mt-0.5 text-[11px] font-medium text-mist-500">
              心智视界
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="主导航">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-mist-100 text-navy-900"
                    : "text-slate-600 hover:bg-mist-50 hover:text-navy-900"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <ThemeToggle />
          {initialUser?.role === "admin" && (
            <Link
              href="/admin"
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors",
                pathname.startsWith("/admin")
                  ? "border-navy-900 bg-navy-900 text-white"
                  : "border-slate-200 bg-slate-50 text-navy-700 hover:bg-mist-100"
              )}
            >
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              后台管理
            </Link>
          )}
          <Link
            href="/profile"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy-900 transition-colors hover:bg-mist-50"
          >
            <User className="h-3.5 w-3.5 shrink-0 text-mist-500" />
            <span className="max-w-[130px] truncate">
              {initialUser ? initialUser.displayName : "匿名访客 / 登录"}
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-md border border-slate-200 p-2 text-slate-600"
            aria-label="展开导航菜单"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-md px-3 py-2 text-sm font-medium",
                    active
                      ? "bg-mist-100 text-navy-900"
                      : "text-slate-600 hover:bg-mist-50"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            {initialUser?.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-navy-700 hover:bg-mist-50"
              >
                后台管理
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
