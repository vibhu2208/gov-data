"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CategoryIcon } from "@/components/CategoryIcon";
import {
  PUBLIC_CATEGORIES,
  categoryIsActive,
  categoryLabel,
} from "@/lib/categories";
import { copy, langHref, type Lang } from "@/lib/i18n";

const primaryNav = [
  { href: "/", key: "home" as const },
  { href: "/search", key: "search" as const },
  { href: "/dashboard", key: "dashboard" as const },
];

export function Header() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const lang = (searchParams.get("lang") === "hi" ? "hi" : "en") as Lang;
  const t = copy[lang];

  function setLang(next: Lang) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "en") params.delete("lang");
    else params.set("lang", next);
    const q = params.toString();
    router.push(q ? `${pathname}?${q}` : pathname);
  }

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      <div className="bg-navy text-white">
        <div className="site-container flex items-center gap-4 py-2.5">
          <Link href={langHref("/", lang)} className="shrink-0">
            <Image
              src="/brand/logo-small.png"
              alt="MyGovResult"
              width={200}
              height={48}
              className="h-10 w-auto rounded-md bg-white object-contain px-1.5 py-0.5"
              priority
            />
          </Link>
          <nav className="hidden flex-1 items-center gap-1 md:flex">
            {primaryNav.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`) ||
                    (item.href === "/dashboard" &&
                      (pathname.startsWith("/login") ||
                        pathname.startsWith("/register")));
              return (
                <Link
                  key={item.key}
                  href={langHref(item.href, lang)}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-terracotta text-white"
                      : "text-white/85 hover:bg-white/10"
                  }`}
                >
                  {t[item.key]}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <div className="flex overflow-hidden rounded-lg border border-white/25 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`px-2.5 py-1.5 ${lang === "en" ? "bg-terracotta" : "hover:bg-white/10"}`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang("hi")}
                className={`px-2.5 py-1.5 ${lang === "hi" ? "bg-terracotta" : "hover:bg-white/10"}`}
              >
                हिं
              </button>
            </div>
            <Link
              href={langHref("/search", lang)}
              className="rounded-lg bg-white/10 px-3 py-1.5 text-sm font-medium hover:bg-white/15 md:hidden"
            >
              {t.search}
            </Link>
          </div>
        </div>
      </div>

      <nav
        aria-label={t.browseCategories}
        className="hidden border-b border-navy/10 bg-white md:block"
      >
        <div className="site-container nav-scroll flex items-stretch gap-0.5 overflow-x-auto py-1.5">
          {PUBLIC_CATEGORIES.map((category) => {
            const active = categoryIsActive(category, pathname);
            return (
              <Link
                key={category.id}
                href={langHref(category.href, lang)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[13px] font-medium whitespace-nowrap transition ${
                  active
                    ? "bg-navy text-white"
                    : "text-navy/80 hover:bg-ivory hover:text-navy"
                }`}
              >
                <CategoryIcon name={category.icon} className="h-4 w-4" />
                {categoryLabel(category, lang, true)}
              </Link>
            );
          })}
        </div>
      </nav>

      <nav
        aria-label={t.browseCategories}
        className="nav-scroll flex gap-1 overflow-x-auto border-b border-navy/10 bg-white px-2 py-1.5 md:hidden"
      >
        {PUBLIC_CATEGORIES.map((category) => {
          const active = categoryIsActive(category, pathname);
          return (
            <Link
              key={category.id}
              href={langHref(category.href, lang)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium ${
                active
                  ? "bg-navy text-white"
                  : "text-navy/80 hover:bg-ivory"
              }`}
            >
              {categoryLabel(category, lang, true)}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
