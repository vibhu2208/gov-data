import type { Lang } from "@/lib/i18n";
import type { AdmitCardDetail } from "@/lib/content/types";
import { ContentDetailShell } from "../ContentDetailShell";
import { ContentPanel } from "../ContentPanel";
import { EmptyState } from "../EmptyState";
import { InstructionsList } from "../InstructionsList";

type Props = { detail: AdmitCardDetail; lang?: Lang };

export function AdmitCardTemplate({ detail, lang = "en" }: Props) {
  const released = detail.releaseStatus === "released" && detail.downloadLink;

  return (
    <ContentDetailShell
      detail={detail}
      lang={lang}
      extraDates={[
        detail.releaseDate
          ? {
              label: lang === "hi" ? "जारी तिथि" : "Release date",
              value: detail.releaseDate,
            }
          : { label: "", value: null },
        detail.examDate
          ? {
              label: lang === "hi" ? "परीक्षा तिथि" : "Exam date",
              value: detail.examDate,
              highlight: true,
            }
          : { label: "", value: null },
      ]}
    >
      <ContentPanel
        id="overview"
        title={lang === "hi" ? "प्रवेश पत्र अवलोकन" : "Admit card overview"}
      >
        {detail.isCityIntimationSlip ? (
          <p className="cd-status-note" role="note">
            {lang === "hi"
              ? "यह परीक्षा शहर सूचना पर्ची (city intimation slip) है — पूर्ण प्रवेश पत्र से अलग।"
              : "This is an exam city intimation slip — distinct from the full admit card."}
          </p>
        ) : null}
        {detail.overview ? <p className="jd-prose">{detail.overview}</p> : null}
        <dl className="jd-facts" style={{ marginTop: "0.85rem" }}>
          {detail.examName ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "परीक्षा" : "Exam"}</dt>
              <dd>{detail.examName}</dd>
            </div>
          ) : null}
          {detail.examinationStage ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "चरण" : "Stage"}</dt>
              <dd>{detail.examinationStage}</dd>
            </div>
          ) : null}
          {detail.examTime ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "समय" : "Time"}</dt>
              <dd>{detail.examTime}</dd>
            </div>
          ) : null}
          {detail.examShift ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "शिफ्ट" : "Shift"}</dt>
              <dd>{detail.examShift}</dd>
            </div>
          ) : null}
          <div className="jd-fact">
            <dt>{lang === "hi" ? "रिलीज़ स्थिति" : "Release status"}</dt>
            <dd>
              {detail.releaseStatus === "released"
                ? lang === "hi"
                  ? "जारी"
                  : "Released"
                : detail.releaseStatus === "upcoming"
                  ? lang === "hi"
                    ? "शीघ्र"
                    : "Upcoming"
                  : lang === "hi"
                    ? "घोषित नहीं"
                    : "Not announced"}
            </dd>
          </div>
        </dl>
      </ContentPanel>

      {released ? (
        <ContentPanel
          id="download"
          title={
            lang === "hi"
              ? "आधिकारिक डाउनलोड"
              : "Official download"
          }
        >
          <div className="jd-links">
            <a
              href={detail.downloadLink!.href}
              target="_blank"
              rel="noopener noreferrer"
              className="jd-btn jd-btn--primary"
              aria-label={`${detail.downloadLink!.label} (official, opens in new tab)`}
            >
              <span>{detail.downloadLink!.label}</span>
              <span className="jd-btn__ext" aria-hidden="true">
                ↗
              </span>
            </a>
          </div>
        </ContentPanel>
      ) : (
        <EmptyState
          title={
            lang === "hi"
              ? "डाउनलोड अभी उपलब्ध नहीं"
              : "Download not available yet"
          }
          message={
            lang === "hi"
              ? "प्रवेश पत्र जारी होने की पुष्टि होने तक नकली डाउनलोड बटन नहीं दिखाया जाता।"
              : "A download action is shown only after the admit card release is confirmed by the source."
          }
        />
      )}

      <InstructionsList
        id="procedure"
        title={lang === "hi" ? "डाउनलोड प्रक्रिया" : "Download procedure"}
        items={detail.downloadProcedure}
      />

      {detail.requiredCredentials.length > 0 ? (
        <ContentPanel
          id="credentials"
          title={
            lang === "hi"
              ? "आवश्यक लॉगिन विवरण"
              : "Required login credentials"
          }
          lead={
            lang === "hi"
              ? "केवल आधिकारिक सूचना में उल्लिखित फ़ील्ड।"
              : "Only fields documented in the official notice."
          }
        >
          <ul className="jd-ulist">
            {detail.requiredCredentials.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </ContentPanel>
      ) : null}

      {detail.centreInfo ? (
        <ContentPanel
          id="centre"
          title={
            lang === "hi"
              ? "परीक्षा केंद्र / शहर जानकारी"
              : "Exam centre / city information"
          }
        >
          <p className="jd-prose">{detail.centreInfo}</p>
        </ContentPanel>
      ) : null}

      <InstructionsList
        id="exam-day"
        title={lang === "hi" ? "परीक्षा-दिन निर्देश" : "Exam-day instructions"}
        items={detail.examDayInstructions}
        ordered={false}
      />
    </ContentDetailShell>
  );
}
