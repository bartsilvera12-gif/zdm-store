"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "@/lib/admin-sample";

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Módulos del panel" className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible md:px-3 md:pb-6">
      {NAV.map((n) => {
        const href = n.slug ? `/admin/${n.slug}` : "/admin";
        const on = n.slug ? pathname.startsWith(href) : pathname === "/admin";
        return (
          <Link
            key={n.slug}
            href={href}
            aria-current={on ? "page" : undefined}
            className={`shrink-0 rounded-[var(--radius)] px-3.5 py-2.5 text-[13px] font-medium transition-colors ${on ? "bg-white text-ink" : "text-white/65 hover:bg-white/10 hover:text-white"}`}
          >
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
