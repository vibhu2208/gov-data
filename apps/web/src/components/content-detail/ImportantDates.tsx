import type { DateFact } from "@/lib/content/types";

type Props = {
  id?: string;
  title: string;
  dates: DateFact[];
  eventLabel?: string;
  dateLabel?: string;
};

export function ImportantDates({
  id = "dates",
  title,
  dates,
  eventLabel = "Event",
  dateLabel = "Date",
}: Props) {
  if (!dates.length) return null;
  return (
    <section id={id} className="jd-panel" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="jd-panel__title">
        {title}
      </h2>
      <div className="jd-table-wrap">
        <table className="jd-table">
          <thead>
            <tr>
              <th scope="col">{eventLabel}</th>
              <th scope="col">{dateLabel}</th>
            </tr>
          </thead>
          <tbody>
            {dates.map((row) => (
              <tr
                key={row.label}
                className={row.highlight ? "jd-table__approaching" : undefined}
              >
                <td>{row.label}</td>
                <td>{row.value ?? "Not Announced"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
