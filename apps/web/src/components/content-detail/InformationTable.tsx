import type { InfoTable } from "@/lib/content/types";

type Props = {
  table: InfoTable;
  caption?: string;
};

export function InformationTable({ table, caption }: Props) {
  const title = caption || table.title;
  return (
    <div className="jd-stack">
      {title ? <p className="jd-table-caption">{title}</p> : null}
      <div className="jd-table-wrap">
        <table className="jd-table">
          <thead>
            <tr>
              {table.columns.map((col) => (
                <th key={col} scope="col">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, idx) => (
              <tr key={idx}>
                {table.columns.map((col) => (
                  <td key={col}>{row[col] ?? "—"}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
