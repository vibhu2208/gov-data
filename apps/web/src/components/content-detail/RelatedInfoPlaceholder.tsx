import type { RelatedPlaceholderItem } from "@/lib/content/types";
import { PAGE_TYPE_LABEL, isAppPageType } from "@/lib/content/page-types";

type Props = {
  id?: string;
  title: string;
  items: RelatedPlaceholderItem[];
  lang?: "en" | "hi";
};

function typeLabel(pageType: string | null | undefined, lang: "en" | "hi") {
  if (!pageType || !isAppPageType(pageType)) return lang === "hi" ? "संबंधित" : "Related";
  return PAGE_TYPE_LABEL[pageType][lang];
}

export function RelatedInfoPlaceholder({
  id = "related",
  title,
  items,
  lang = "en",
}: Props) {
  if (!items.length) return null;
  return (
    <section id={id} className="jd-panel" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="jd-panel__title">
        {title}
      </h2>
      <ul className="jd-related">
        {items.map((item) => (
          <li key={`${item.href || ""}-${item.title}`}>
            {item.href ? (
              <a href={item.href}>
                <span className="jd-related__type">
                  {typeLabel(item.pageType, lang)}
                </span>
                {item.title}
                {item.date ? (
                  <span className="jd-related__date"> · {item.date}</span>
                ) : null}
                {item.summary ? (
                  <p className="jd-timeline__detail">{item.summary}</p>
                ) : null}
              </a>
            ) : (
              <div className="jd-related__placeholder">
                <span className="jd-related__type">
                  {typeLabel(item.pageType, lang)}
                </span>
                {item.title}
                {item.note ? (
                  <p className="jd-timeline__detail">{item.note}</p>
                ) : null}
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
