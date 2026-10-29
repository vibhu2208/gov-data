import type { OfficialDocument } from "@/lib/content/types";

type Props = {
  id?: string;
  title: string;
  documents: OfficialDocument[];
  emptyLabel?: string;
};

function ExternalLink({
  doc,
}: {
  doc: OfficialDocument;
}) {
  return (
    <a
      href={doc.href}
      target="_blank"
      rel="noopener noreferrer"
      className={
        doc.primary ? "jd-btn jd-btn--primary" : "jd-btn jd-btn--secondary"
      }
      aria-label={`${doc.label} (official, opens in new tab)`}
    >
      <span>{doc.label}</span>
      <span className="jd-btn__ext" aria-hidden="true">
        ↗
      </span>
    </a>
  );
}

export function DocumentDownloadList({
  id = "documents",
  title,
  documents,
  emptyLabel,
}: Props) {
  if (!documents.length) {
    if (!emptyLabel) return null;
    return (
      <section id={id} className="jd-panel" aria-labelledby={`${id}-title`}>
        <h2 id={`${id}-title`} className="jd-panel__title">
          {title}
        </h2>
        <p className="jd-empty">{emptyLabel}</p>
      </section>
    );
  }

  return (
    <section id={id} className="jd-panel" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="jd-panel__title">
        {title}
      </h2>
      <div className="jd-links">
        {documents.map((doc) => (
          <ExternalLink key={`${doc.label}-${doc.href}`} doc={doc} />
        ))}
      </div>
    </section>
  );
}
