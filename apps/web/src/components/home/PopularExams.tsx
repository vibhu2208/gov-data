import Link from "next/link";
import { POPULAR_EXAMS } from "@/lib/popular-exams";
import { copy, langHref, type Lang } from "@/lib/i18n";

export function PopularExams({ lang }: { lang: Lang }) {
  const t = copy[lang];

  return (
    <section className="border-t border-navy/5 bg-white">
      <div className="site-container py-10 md:py-12">
        <div className="mb-6 max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-navy">
            {t.popularExams}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-charcoal/75">
            {t.popularExamsSub}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {POPULAR_EXAMS.map((exam) => (
            <Link
              key={exam.slug}
              href={langHref(`/exam/${exam.slug}`, lang)}
              className="group rounded-2xl border border-navy/10 bg-ivory px-4 py-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-terracotta/35 hover:bg-white hover:shadow-card"
            >
              <p className="text-sm font-bold text-navy group-hover:text-terracotta">
                {exam.label[lang]}
              </p>
              <p className="mt-1 text-xs text-charcoal/70">{exam.blurb[lang]}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
