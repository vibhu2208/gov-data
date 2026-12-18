import Link from "next/link";
import { DEPARTMENT_GROUPS } from "@/lib/department-groups";
import { copy, langHref, type Lang } from "@/lib/i18n";
import { slugifyHub } from "@/lib/jobs";

export function DepartmentBrowse({
  lang,
  departments,
  groupCounts,
}: {
  lang: Lang;
  departments: Array<{ name: string; count: number }>;
  groupCounts?: Record<string, number>;
}) {
  const t = copy[lang];
  const groupedNames = new Set(
    departments
      .filter((department) =>
        DEPARTMENT_GROUPS.some((group) =>
          group.terms.some((term) =>
            department.name.toLowerCase().includes(term.toLowerCase())
          )
        )
      )
      .map((department) => department.name)
  );
  const extraDepartments = departments.filter(
    (department) => !groupedNames.has(department.name)
  );

  return (
    <section className="border-t border-navy/5">
      <div className="site-container py-10 md:py-12">
        <div className="mb-6 max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-navy">
            {t.browseByDepartment}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-charcoal/75">
            {t.browseByDepartmentSub}
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {DEPARTMENT_GROUPS.map((group) => {
            const count = groupCounts?.[group.slug] ?? 0;
            return (
              <Link
                key={group.slug}
                href={langHref(`/search?group=${group.slug}`, lang)}
                className="flex items-center justify-between gap-3 rounded-2xl border border-navy/10 bg-white px-4 py-4 shadow-card transition duration-200 hover:border-terracotta/35 hover:shadow-lift"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-navy">
                    {group.label[lang]}
                  </span>
                  <span className="mt-1 block text-xs text-charcoal/65">
                    {group.blurb[lang]}
                  </span>
                  <span className="mt-2 block text-xs font-semibold text-terracotta">
                    {count > 0 ? `${count} ${t.latestUpdates}` : t.viewAll}
                  </span>
                </span>
                <span className="text-sm font-semibold text-terracotta" aria-hidden="true">
                  →
                </span>
              </Link>
            );
          })}
        </div>
        {extraDepartments.length > 0 ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {extraDepartments.map((department) => (
              <Link
                key={department.name}
                href={langHref(`/department/${slugifyHub(department.name)}`, lang)}
                className="flex items-center justify-between gap-3 rounded-2xl border border-navy/10 bg-white px-4 py-4 shadow-card transition duration-200 hover:border-terracotta/35 hover:shadow-lift"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-navy">
                    {department.name}
                  </span>
                  <span className="mt-1 block text-xs text-charcoal/65">
                    {department.count} {t.latestUpdates}
                  </span>
                </span>
                <span className="text-sm font-semibold text-terracotta" aria-hidden="true">
                  →
                </span>
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
