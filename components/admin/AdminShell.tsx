"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { AdminCreditTag } from "@/components/admin/AdminCreditTag";
import { AdminSearchBar } from "@/components/admin/AdminSearchBar";
import { AdminSearchProvider } from "@/components/admin/admin-search-context";

export type AdminNavItem = { href: string; label: string };

export function AdminShell({
  nav,
  children,
  buildSha,
}: {
  nav: AdminNavItem[];
  children: ReactNode;
  buildSha?: string;
}) {
  return (
    <div
      data-admin-shell
      className="flex min-h-screen flex-col bg-black text-white antialiased selection:bg-white/20 selection:text-white"
    >
      <div className="sticky top-0 z-40 w-full border-b border-white/10 bg-black/95 px-3 py-3 backdrop-blur-sm sm:px-6 sm:py-4">
        <AdminCreditTag />
      </div>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-56 shrink-0 flex-col border-r border-white/15 bg-black md:flex">
          <div className="border-b border-white/10 px-6 pb-5 pt-6">
            <p className="font-[family-name:var(--font-display)] text-xl font-bold text-white">
              Vi.Luxora
            </p>
            <p className="mt-1 text-xs font-bold uppercase tracking-widest text-[#FF3E6C]">
              Admin
            </p>
          </div>
          <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 pb-2">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="admin-nav-link rounded-xl px-3 py-2.5 text-sm font-medium text-white/85"
              >
                {item.label}
              </Link>
            ))}
            {buildSha ? (
              <p
                className="mt-2 px-3 font-mono text-[10px] leading-tight text-white/35"
                title="Current deployment commit"
              >
                Build {buildSha.slice(0, 7)}
              </p>
            ) : null}
            <Link
              href="/"
              className="admin-nav-link mt-4 rounded-xl px-3 py-2.5 text-sm text-white/45"
            >
              ← Storefront
            </Link>
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col bg-black">
          <header className="border-b border-white/15 bg-black px-4 py-3 md:hidden">
            <p className="font-[family-name:var(--font-display)] text-lg font-bold text-white">
              Vi.Luxora
            </p>
            <p className="mt-0.5 text-xs font-bold uppercase tracking-widest text-[#FF3E6C]">
              Admin
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="admin-nav-link rounded-lg border border-white/15 bg-white/10 px-3 py-1 text-xs text-white"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </header>

          <AdminSearchProvider>
            <AdminSearchBar />
            <div className="flex-1 bg-black p-4 text-white sm:p-8">{children}</div>
          </AdminSearchProvider>
        </div>
      </div>
    </div>
  );
}
