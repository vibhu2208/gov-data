import Link from "next/link";
import type { PageType } from "@prisma/client";
import { CategoryIcon } from "@/components/CategoryIcon";
import {
  PUBLIC_CATEGORIES,
  categoryLabel,
  formatUpdateCount,
} from "@/lib/categories";
import { copy, langHref, type Lang } from "@/lib/i18n";

const QUICK_IDS: PageType[] = ["job", "admit_card", "result", "answer_key"];

export function QuickAccessCards({
  lang,
  counts,
}: {
  lang: Lang;
  counts?: Partial<Record<PageType, number>>;
}) {
  const t = copy[lang];
  const cards = QUICK_IDS.map((id) =>
    PUBLIC_CATEGORIES.find((category) => category.id === id)
  ).filter((category): category is (typeof PUBLIC_CATEGORIES)[number] =>
    Boolean(category)
  );

  return (
    <section className="site-container py-10 md:py-12">
      <div className="mb-6 max-w-2xl">
        <h2 className="font-display text-2xl font-bold tracking-tight text-navy">
          {t.quickAccess}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-charcoal/75">
          {t.quickAccessSub}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {cards.map((category) => {
          const count = counts?.[category.id];
          return (
            <Link
              key={category.id}
              href={langHref(category.href, lang)}
              className="group flex flex-col rounded-2xl border border-navy/10 bg-white p-4 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-terracotta/40 hover:shadow-lift sm:p-5"
            >
              <span className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-navy/[0.07] text-navy transition group-hover:bg-terracotta/10 group-hover:text-terracotta">
                <CategoryIcon name={category.icon} />
              </span>
              <h3 className="font-display text-base font-semibold leading-snug text-navy group-hover:text-terracotta">
                {categoryLabel(category, lang, true)}
              </h3>
              <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-charcoal/70 sm:text-sm">
                {category.description[lang]}
              </p>
              <span className="mt-4 inline-flex items-center justify-between text-xs font-semibold text-terracotta">
                {formatUpdateCount(count, lang)}
                <span aria-hidden="true" className="transition group-hover:translate-x-0.5">
                  →
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
