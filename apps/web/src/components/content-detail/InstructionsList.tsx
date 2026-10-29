import type { InstructionItem } from "@/lib/content/types";

type Props = {
  id?: string;
  title: string;
  items: InstructionItem[];
  ordered?: boolean;
};

export function InstructionsList({
  id,
  title,
  items,
  ordered = true,
}: Props) {
  if (!items.length) return null;
  const ListTag = ordered ? "ol" : "ul";
  const className = ordered ? "jd-olist" : "jd-ulist";
  return (
    <section
      id={id}
      className="jd-panel"
      aria-labelledby={id ? `${id}-title` : undefined}
    >
      <h2 id={id ? `${id}-title` : undefined} className="jd-panel__title">
        {title}
      </h2>
      <ListTag className={className}>
        {items.map((item) => (
          <li key={item.text}>
            {item.text}
            {item.note ? (
              <span className="jd-check__meta"> — {item.note}</span>
            ) : null}
          </li>
        ))}
      </ListTag>
    </section>
  );
}
