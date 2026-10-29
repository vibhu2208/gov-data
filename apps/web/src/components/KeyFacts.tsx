import {
  fieldNum,
  fieldStr,
  formatDate,
  type JobFields,
} from "@/lib/jobs";
import { copy, type Lang } from "@/lib/i18n";

type Props = {
  fields: JobFields;
  department: string | null;
  officialUrl: string | null;
  lang?: Lang;
};

export function KeyFacts({ fields, department, officialUrl, lang = "en" }: Props) {
  const t = copy[lang];
  const lastDate = fieldStr(fields, "lastDate", "applicationEnd", "examDate", "resultDate");
  const vacancies = fieldNum(fields, "vacanciesTotal", "vacancies");
  const salary = fieldStr(fields, "salary", "payScale", "salaryRange");
  const ageMin = fieldNum(fields, "ageMin");
  const ageMax = fieldNum(fields, "ageMax");
  const qualification = fieldStr(fields, "qualification", "eligibility");
  const fee = fieldStr(fields, "feeGeneral", "applicationFee", "fee");

  const age =
    ageMin != null || ageMax != null
      ? `${ageMin ?? "—"} – ${ageMax ?? "—"} years`
      : null;

  const rows: Array<{ label: string; value: string }> = [
    { label: t.department, value: department || "—" },
    { label: t.lastDate, value: formatDate(lastDate) },
    { label: t.vacancies, value: vacancies != null ? String(vacancies) : "—" },
    { label: t.salary, value: salary || "—" },
    { label: t.age, value: age || "—" },
    { label: t.qualification, value: qualification || "—" },
    { label: t.fee, value: fee ? (fee.match(/^\d+$/) ? `₹${fee}` : fee) : "—" },
  ];

  return (
    <section className="card-panel border-l-4 border-l-terracotta">
      <h2 className="mb-3 font-display text-lg font-semibold text-navy">{t.keyFacts}</h2>
      <dl className="grid gap-3 sm:grid-cols-2">
        {rows.map((r) => (
          <div key={r.label}>
            <dt className="text-xs font-medium uppercase tracking-wide text-charcoal/60">
              {r.label}
            </dt>
            <dd className="mt-0.5 text-sm font-semibold text-charcoal">{r.value}</dd>
          </div>
        ))}
      </dl>
      {officialUrl && (
        <a
          href={officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-accent mt-4 w-full sm:w-auto"
        >
          {t.applyOfficial}
        </a>
      )}
    </section>
  );
}
