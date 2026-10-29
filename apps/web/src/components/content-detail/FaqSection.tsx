type Faq = { q: string; a: string };

type Props = {
  id?: string;
  title: string;
  faqs: Faq[];
};

export function FaqSection({ id = "faqs", title, faqs }: Props) {
  if (!faqs.length) return null;
  return (
    <section id={id} className="jd-panel" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="jd-panel__title">
        {title}
      </h2>
      <div className="jd-faq">
        {faqs.map((faq) => (
          <details key={faq.q}>
            <summary>{faq.q}</summary>
            <p>{faq.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
