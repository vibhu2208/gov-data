import Image from "next/image";
import Link from "next/link";
import { PUBLIC_CATEGORIES, categoryLabel } from "@/lib/categories";
import { SITE_DISCLAIMER, SITE_NAME, SITE_TAGLINE_EN, SITE_TAGLINE_HI } from "@/lib/site";

const legal = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/editorial-policy", label: "Editorial policy" },
  { href: "/corrections", label: "Corrections" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/disclaimer", label: "Disclaimer" },
];

export function Footer() {
  return (
    <footer className="mt-auto bg-navy text-white">
      <div className="site-container grid gap-10 py-12 md:grid-cols-[200px_1fr_1fr]">
        <div>
          <Image
            src="/brand/logo-large.png"
            alt={SITE_NAME}
            width={200}
            height={200}
            className="h-auto w-40 rounded-2xl bg-white object-contain p-2"
          />
        </div>
        <div>
          <p className="font-display text-lg font-semibold">{SITE_NAME}</p>
          <p className="mt-2 text-sm text-white/80">{SITE_TAGLINE_EN}</p>
          <p className="mt-1 text-sm text-white/70">{SITE_TAGLINE_HI}</p>
          <p className="mt-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm leading-relaxed text-white/80">
            {SITE_DISCLAIMER}
          </p>
        </div>
        <div className="grid gap-8 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/50">
              Categories
            </p>
            <nav className="mt-3 grid gap-1.5 text-sm">
              {PUBLIC_CATEGORIES.map((category) => (
                <Link
                  key={category.id}
                  href={category.href}
                  className="text-white/80 underline-offset-2 transition hover:text-white hover:underline"
                >
                  {categoryLabel(category, "en")}
                </Link>
              ))}
            </nav>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/50">
              Legal
            </p>
            <nav className="mt-3 grid gap-1.5 text-sm">
              {legal.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-white/80 underline-offset-2 transition hover:text-white hover:underline"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="site-container py-4 text-xs text-white/55">
          © {new Date().getFullYear()} {SITE_NAME}. Independent information
          portal. Always follow official apply links.
        </p>
      </div>
    </footer>
  );
}
