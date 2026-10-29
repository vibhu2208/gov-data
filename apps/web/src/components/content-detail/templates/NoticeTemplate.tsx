import type { Lang } from "@/lib/i18n";
import type { NoticeDetail, NoticeType } from "@/lib/content/types";
import { ContentDetailShell } from "../ContentDetailShell";
import { ContentPanel } from "../ContentPanel";

const NOTICE_TYPE_LABEL: Record<NoticeType, { en: string; hi: string }> = {
  corrigendum: { en: "Corrigendum", hi: "शुद्धिपत्र" },
  examination_postponement: {
    en: "Examination postponement",
    hi: "परीक्षा स्थगन",
  },
  date_extension: { en: "Date extension", hi: "तिथि विस्तार" },
  schedule_revision: { en: "Schedule revision", hi: "अनुसूची संशोधन" },
  recruitment_cancellation: {
    en: "Recruitment cancellation",
    hi: "भर्ती रद्दीकरण",
  },
  administrative_circular: {
    en: "Administrative circular",
    hi: "प्रशासनिक परिपत्र",
  },
  general_examination_notice: {
    en: "General examination notice",
    hi: "सामान्य परीक्षा सूचना",
  },
  other: { en: "General notice", hi: "सामान्य सूचना" },
};

type Props = { detail: NoticeDetail; lang?: Lang };

export function NoticeTemplate({ detail, lang = "en" }: Props) {
  const typeLabel = detail.noticeType
    ? NOTICE_TYPE_LABEL[detail.noticeType][lang]
    : null;

  return (
    <ContentDetailShell
      detail={detail}
      lang={lang}
      extraDates={[
        detail.effectiveDate
          ? {
              label: lang === "hi" ? "प्रभावी तिथि" : "Effective date",
              value: detail.effectiveDate,
            }
          : { label: "", value: null },
        detail.deadline
          ? {
              label: lang === "hi" ? "समय सीमा" : "Deadline",
              value: detail.deadline,
              highlight: true,
            }
          : { label: "", value: null },
      ]}
    >
      <ContentPanel
        id="overview"
        title={lang === "hi" ? "सूचना विवरण" : "Notice details"}
      >
        {typeLabel ? (
          <p className="cd-status-note">
            {lang === "hi" ? "प्रकार" : "Notice type"}: <strong>{typeLabel}</strong>
          </p>
        ) : null}
        {detail.overview ? <p className="jd-prose">{detail.overview}</p> : null}
      </ContentPanel>

      {detail.keyPoints.length > 0 ? (
        <ContentPanel
          id="key-points"
          title={lang === "hi" ? "मुख्य बिंदु" : "Key points"}
        >
          <ul className="jd-ulist">
            {detail.keyPoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </ContentPanel>
      ) : null}

      {detail.fullContent ? (
        <ContentPanel
          id="full-notice"
          title={lang === "hi" ? "पूर्ण सूचना सामग्री" : "Full notice content"}
        >
          <p className="jd-prose">{detail.fullContent}</p>
        </ContentPanel>
      ) : null}

      {detail.document ? (
        <ContentPanel
          id="notice-document"
          title={
            lang === "hi"
              ? "आधिकारिक दस्तावेज़"
              : "Official notice document"
          }
        >
          <div className="jd-links">
            <a
              href={detail.document.href}
              target="_blank"
              rel="noopener noreferrer"
              className="jd-btn jd-btn--primary"
            >
              <span>{detail.document.label}</span>
              <span className="jd-btn__ext" aria-hidden="true">
                ↗
              </span>
            </a>
          </div>
          <p className="cd-status-note">
            {lang === "hi"
              ? "मूल प्रकाशन तिथि और संदर्भ संख्या संरक्षित रखी गई हैं। संशोधित सूचना पिछली सूचना को चुपचाप नहीं बदलती।"
              : "Original publication date and reference number are preserved. A revised notice does not silently overwrite a previous one."}
          </p>
        </ContentPanel>
      ) : null}
    </ContentDetailShell>
  );
}
