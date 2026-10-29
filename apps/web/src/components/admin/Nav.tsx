"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/scraper", label: "Scraper" },
  { href: "/admin/sources", label: "Sources" },
  { href: "/admin/jobs", label: "Jobs" },
  { href: "/admin/jobs/new", label: "Manual Entry" },
  { href: "/admin/review", label: "Review Queue" },
  { href: "/admin/notices", label: "Notices" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <aside className="flex w-56 shrink-0 flex-col gap-1 border-r border-[var(--border)] p-4">
      <div className="mb-6 px-2">
        <div className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
          MyGovResult
        </div>
        <div className="text-lg font-semibold">Admin</div>
        <Link href="/" className="mt-1 block text-xs text-[var(--accent)] hover:underline">
          ← Public site
        </Link>
      </div>
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={`nav-link ${
            pathname === l.href ||
            (l.href !== "/admin/dashboard" && pathname.startsWith(l.href + "/"))
              ? "active"
              : ""
          }`}
        >
          {l.label}
        </Link>
      ))}
      <form action="/api/admin/auth/logout" method="post" className="mt-auto pt-6">
        <button type="submit" className="nav-link w-full text-left">
          Log out
        </button>
      </form>
    </aside>
  );
}
