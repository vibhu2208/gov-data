type Fact = { label: string; value: string };

type Props = {
  id?: string;
  title: string;
  facts: Fact[];
};

export function MetadataPanel({ id = "metadata", title, facts }: Props) {
  if (!facts.length) return null;
  return (
    <section id={id} className="jd-panel" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="jd-panel__title">
        {title}
      </h2>
      <dl className="jd-facts">
        {facts.map((fact) => (
          <div key={fact.label} className="jd-fact">
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
