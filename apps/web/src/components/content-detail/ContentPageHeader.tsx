import { StatusIndicator } from "./StatusIndicator";
import type { ContentStatus } from "@/lib/content/types";

type Props = {
  categoryLabel: string;
  title: string;
  issuingAuthority?: string | null;
  status?: ContentStatus | null;
  publicationDate?: string | null;
  lastUpdatedAt?: string | null;
  referenceNumber?: string | null;
  lang?: "en" | "hi";
};

export function ContentPageHeader({
  categoryLabel,
  title,
  issuingAuthority,
  status,
  publicationDate,
  lastUpdatedAt,
  referenceNumber,
  lang = "en",
}: Props) {
  return (
    <header className="jd-header">
      <div className="jd-header__meta">
        <span className="jd-badge jd-badge--not_announced">{categoryLabel}</span>
        <StatusIndicator status={status} lang={lang} />
      </div>
      <h1 className="jd-header__title">{title}</h1>
      {issuingAuthority ? (
        <p className="jd-header__org">{issuingAuthority}</p>
      ) : null}
      <div className="jd-header__facts">
        {referenceNumber ? (
          <span>
            {lang === "hi" ? "संदर्भ" : "Reference"}:{" "}
            <strong>{referenceNumber}</strong>
          </span>
        ) : null}
        {publicationDate ? (
          <span>
            {lang === "hi" ? "प्रकाशन" : "Published"}:{" "}
            <strong>{publicationDate}</strong>
          </span>
        ) : null}
        {lastUpdatedAt ? (
          <span>
            {lang === "hi" ? "अद्यतन" : "Updated"}:{" "}
            <strong>{lastUpdatedAt}</strong>
          </span>
        ) : null}
      </div>
    </header>
  );
}
