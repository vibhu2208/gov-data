import Link from "next/link";
import { Fragment } from "react";

export type Crumb = {
  label: string;
  href?: string;
};

type Props = {
  items: Crumb[];
};

export function Breadcrumbs({ items }: Props) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="jd-crumbs">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          const label =
            isLast && item.label.length > 64
              ? `${item.label.slice(0, 64)}…`
              : item.label;
          return (
            <Fragment key={`${item.label}-${idx}`}>
              {idx > 0 ? (
                <li className="jd-crumbs__sep" aria-hidden="true">
                  /
                </li>
              ) : null}
              <li
                className={isLast ? "jd-crumbs__current" : undefined}
                aria-current={isLast ? "page" : undefined}
              >
                {item.href && !isLast ? (
                  <Link href={item.href}>{label}</Link>
                ) : (
                  label
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
