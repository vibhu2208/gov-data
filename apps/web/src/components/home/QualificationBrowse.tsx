import Link from "next/link";
import { copy, langHref, type Lang } from "@/lib/i18n";
import { QUALIFICATION_BROWSE } from "@/lib/qualifications";

export function QualificationBrowse({ lang }: { lang: Lang }) {
  const t = copy[lang];

  return (
    <section className="border-t border-navy/5 bg-white">
      <div className="site-container py-10 md:py-12">
        <div className="mb-6 max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-navy">
            {t.browseByQualification}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-charcoal/75">
            {t.browseByQualificationSub}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {QUALIFICATION_BROWSE.map((item) => (
            <Link
              key={item.slug}
              href={langHref(`/qualification/${item.slug}`, lang)}
              className="rounded-2xl border border-navy/10 bg-ivory px-4 py-5 text-center shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-terracotta/35 hover:bg-white hover:shadow-card"
            >
              <span className="block font-display text-base font-bold text-navy">
                {item.label[lang]}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
