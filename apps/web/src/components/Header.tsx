"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CategoryIcon } from "@/components/CategoryIcon";
import {
  PUBLIC_CATEGORIES,
  categoryIsActive,
  categoryLabel,
} from "@/lib/categories";
import { copy, langHref, type Lang } from "@/lib/i18n";

export function Header() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const lang = (searchParams.get("lang") === "hi" ? "hi" : "en") as Lang;
  const t = copy[lang];
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMenuOpen(false);
    setLangOpen(false);
  }, [pathname, searchParams]);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 16);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me")
      .then((res) => {
        if (!cancelled) setLoggedIn(res.ok);
      })
      .catch(() => {
        if (!cancelled) setLoggedIn(false);
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!langRef.current?.contains(event.target as Node)) {
        setLangOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  function setLang(next: Lang) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "en") params.delete("lang");
    else params.set("lang", next);
    const q = params.toString();
    setLangOpen(false);
    router.push(q ? `${pathname}?${q}` : pathname);
  }

  const searchActive = pathname === "/search" || pathname.startsWith("/search/");
  const accountHref = loggedIn ? "/dashboard" : "/login";
  const accountLabel = loggedIn ? t.dashboard : t.login;

  return (
    <header
      className={`sticky top-0 z-40 transition-[padding] duration-300 ${
        scrolled ? "px-3 pt-3 sm:px-4" : "px-0 pt-0"
      }`}
    >
      <div
        className={`mx-auto flex items-center gap-2 bg-navy text-white shadow-header transition-[border-radius,max-width,padding] duration-300 sm:gap-2.5 ${
          scrolled
            ? "max-w-site rounded-full py-1.5 pl-1.5 pr-2 sm:pl-2 sm:pr-2.5"
            : "max-w-none rounded-none px-3 py-1.5 sm:px-6"
        }`}
      >
        <Link href={langHref("/", lang)} className="shrink-0">
          <Image
            src="/brand/logo-small.png"
            alt="MyGovResult"
            width={200}
            height={48}
            className={`h-9 w-auto bg-white object-contain px-1.5 py-0.5 transition-[border-radius] duration-300 sm:h-10 ${
              scrolled ? "rounded-full" : "rounded-lg"
            }`}
            priority
          />
        </Link>

        <nav
          aria-label={t.browseCategories}
          className="nav-scroll hidden min-w-0 flex-1 items-center overflow-x-auto xl:flex"
        >
          {PUBLIC_CATEGORIES.map((category) => {
            const active = categoryIsActive(category, pathname);
            return (
              <Link
                key={category.id}
                href={langHref(category.href, lang)}
                className={`inline-flex min-w-[4.25rem] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-0.5 text-[10px] font-semibold whitespace-nowrap transition xl:text-[11px] ${
                  active
                    ? "bg-white/15 text-white"
                    : "text-white/85 hover:bg-white/10 hover:text-white"
                }`}
              >
                <CategoryIcon
                  name={category.icon}
                  className={scrolled ? "h-3.5 w-3.5" : "h-[1.125rem] w-[1.125rem]"}
                />
                {categoryLabel(category, lang, true)}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
          <Link
            href={langHref("/search", lang)}
            aria-label={t.search}
            aria-current={searchActive ? "page" : undefined}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition ${
              searchActive ? "bg-white/15 text-white" : "text-white hover:bg-white/10"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              className={scrolled ? "h-3.5 w-3.5" : "h-4 w-4"}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="6.5" />
              <path d="M16 16.5 20.5 21" strokeLinecap="round" />
            </svg>
          </Link>

          <div className="relative" ref={langRef}>
            <button
              type="button"
              onClick={() => setLangOpen((open) => !open)}
              className="inline-flex items-center gap-1 rounded-full px-1.5 py-1 text-xs font-semibold text-white transition hover:bg-white/10 sm:px-2 sm:text-sm"
              aria-haspopup="listbox"
              aria-expanded={langOpen}
              aria-label={lang === "hi" ? t.languageHindi : t.languageEnglish}
            >
              <svg
                viewBox="0 0 24 24"
                className={scrolled ? "h-3.5 w-3.5" : "h-4 w-4"}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="8" />
                <path d="M4 12h16M12 4c2.4 2.6 3.6 5.4 3.6 8s-1.2 5.4-3.6 8c-2.4-2.6-3.6-5.4-3.6-8S9.6 6.6 12 4Z" />
              </svg>
              <span className="hidden sm:inline">
                {lang === "hi" ? t.languageHindi : t.languageEnglish}
              </span>
              <span aria-hidden="true" className="text-[10px]">
                ▾
              </span>
            </button>
            {langOpen ? (
              <div
                className="absolute right-0 z-50 mt-2 min-w-[8.5rem] overflow-hidden rounded-xl border border-navy/10 bg-white py-1 text-navy shadow-lift"
                role="listbox"
              >
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  className={`block w-full px-3 py-2 text-left text-sm ${
                    lang === "en" ? "bg-ivory font-semibold" : "hover:bg-ivory"
                  }`}
                  role="option"
                  aria-selected={lang === "en"}
                >
                  {t.languageEnglish}
                </button>
                <button
                  type="button"
                  onClick={() => setLang("hi")}
                  className={`block w-full px-3 py-2 text-left text-sm ${
                    lang === "hi" ? "bg-ivory font-semibold" : "hover:bg-ivory"
                  }`}
                  role="option"
                  aria-selected={lang === "hi"}
                >
                  {t.languageHindi}
                </button>
              </div>
            ) : null}
          </div>

          <Link
            href={langHref(accountHref, lang)}
            aria-label={accountLabel}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-2 py-1.5 text-xs font-semibold text-navy shadow-sm transition hover:bg-ivory sm:px-3 sm:text-sm"
          >
            <svg
              viewBox="0 0 24 24"
              className={scrolled ? "h-3.5 w-3.5" : "h-4 w-4"}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="3.2" />
              <path d="M5.5 19a6.5 6.5 0 0 1 13 0" strokeLinecap="round" />
            </svg>
            <span className="hidden sm:inline">{accountLabel}</span>
          </Link>

          <button
            type="button"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/15 xl:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-category-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="sr-only">
              {menuOpen ? t.closeMenu : t.openMenu}
            </span>
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <nav
        aria-label={t.browseCategories}
        className={`nav-scroll mx-auto mt-1 flex items-stretch overflow-x-auto bg-navy px-1.5 py-0.5 text-white transition-[border-radius,max-width] duration-300 xl:hidden ${
          scrolled ? "max-w-site rounded-full" : "max-w-none rounded-none"
        }`}
      >
        {PUBLIC_CATEGORIES.map((category) => {
          const active = categoryIsActive(category, pathname);
          return (
            <Link
              key={category.id}
              href={langHref(category.href, lang)}
              className={`inline-flex min-w-[4.25rem] shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                active ? "bg-white/15 text-white" : "text-white/85"
              }`}
            >
              <CategoryIcon
                name={category.icon}
                className={scrolled ? "h-3.5 w-3.5" : "h-[1.125rem] w-[1.125rem]"}
              />
              {categoryLabel(category, lang, true)}
            </Link>
          );
        })}
      </nav>

      {menuOpen ? (
        <nav
          id="mobile-category-nav"
          className={`mx-auto mt-2 bg-navy p-3 text-white shadow-header transition-[border-radius,max-width] duration-300 xl:hidden ${
            scrolled ? "max-w-site rounded-3xl" : "max-w-none rounded-none"
          }`}
          aria-label={t.browseCategories}
        >
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            <Link
              href={langHref("/", lang)}
              className={`rounded-2xl px-3 py-2.5 text-sm font-semibold ${
                pathname === "/" ? "bg-white/15" : "hover:bg-white/10"
              }`}
            >
              {t.home}
            </Link>
            <Link
              href={langHref("/search", lang)}
              className={`rounded-2xl px-3 py-2.5 text-sm font-semibold ${
                searchActive ? "bg-white/15" : "hover:bg-white/10"
              }`}
            >
              {t.search}
            </Link>
            {PUBLIC_CATEGORIES.map((category) => {
              const active = categoryIsActive(category, pathname);
              return (
                <Link
                  key={category.id}
                  href={langHref(category.href, lang)}
                  className={`inline-flex items-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-semibold ${
                    active ? "bg-white/15" : "hover:bg-white/10"
                  }`}
                >
                  <CategoryIcon name={category.icon} className="h-4 w-4" />
                  {categoryLabel(category, lang, true)}
                </Link>
              );
            })}
            <Link
              href={langHref(accountHref, lang)}
              className="rounded-2xl bg-white px-3 py-2.5 text-sm font-semibold text-navy"
            >
              {accountLabel}
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
