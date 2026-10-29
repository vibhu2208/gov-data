import { SITE_DISCLAIMER, SITE_NAME } from "@/lib/site";
import { formatDate } from "@/lib/jobs";

type Props = {
  id?: string;
  title: string;
  officialSourceUrl?: string | null;
  verifiedAt?: Date | null;
  lang?: "en" | "hi";
};

export function OfficialSourceBlock({
  id = "source",
  title,
  officialSourceUrl,
  verifiedAt,
  lang = "en",
}: Props) {
  return (
    <section id={id} className="jd-panel" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="jd-panel__title">
        {title}
      </h2>
      <div className="jd-source">
        {officialSourceUrl ? (
          <p>
            {lang === "hi" ? "आधिकारिक स्रोत" : "Official source"}:{" "}
            <a
              href={officialSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {officialSourceUrl}
            </a>
          </p>
        ) : (
          <p className="jd-empty">
            {lang === "hi"
              ? "आधिकारिक स्रोत URL उपलब्ध नहीं है।"
              : "Official source URL is not available."}
          </p>
        )}
        {verifiedAt ? (
          <p>
            {lang === "hi" ? "अंतिम सत्यापन" : "Last verified"}:{" "}
            {formatDate(verifiedAt)}
          </p>
        ) : null}
        <div className="jd-disclaimer">
          <strong>{SITE_NAME}</strong> {SITE_DISCLAIMER}
        </div>
      </div>
    </section>
  );
}
