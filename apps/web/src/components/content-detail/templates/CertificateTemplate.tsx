import type { Lang } from "@/lib/i18n";
import type { CertificateDetail } from "@/lib/content/types";
import { ContentDetailShell } from "../ContentDetailShell";
import { ContentPanel } from "../ContentPanel";
import { InstructionsList } from "../InstructionsList";

type Props = { detail: CertificateDetail; lang?: Lang };

export function CertificateTemplate({ detail, lang = "en" }: Props) {
  return (
    <ContentDetailShell
      detail={detail}
      lang={lang}
      extraDates={
        detail.applicationDeadline
          ? [
              {
                label: lang === "hi" ? "आवेदन समय सीमा" : "Application deadline",
                value: detail.applicationDeadline,
                highlight: true,
              },
            ]
          : []
      }
    >
      <ContentPanel
        id="overview"
        title={
          lang === "hi" ? "प्रमाणपत्र सूचना अवलोकन" : "Certificate notice overview"
        }
      >
        {detail.overview ? <p className="jd-prose">{detail.overview}</p> : null}
        <dl className="jd-facts" style={{ marginTop: "0.85rem" }}>
          {detail.certificateType ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "प्रकार" : "Certificate type"}</dt>
              <dd>{detail.certificateType}</dd>
            </div>
          ) : null}
          {detail.applicationFee ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "शुल्क" : "Fee"}</dt>
              <dd>{detail.applicationFee}</dd>
            </div>
          ) : null}
        </dl>
        <p className="cd-status-note" role="note">
          {lang === "hi"
            ? "प्रमाणपत्र नियम प्राधिकरण और राज्य के अनुसार भिन्न हो सकते हैं।"
            : "Certificate rules may differ by authority and state; do not assume universal validity."}
        </p>
      </ContentPanel>

      {detail.purpose ? (
        <ContentPanel
          id="purpose"
          title={lang === "hi" ? "उद्देश्य और प्रयोज्यता" : "Purpose and applicability"}
        >
          <p className="jd-prose">{detail.purpose}</p>
          {detail.applicability ? (
            <p className="jd-prose" style={{ marginTop: "0.65rem" }}>
              {detail.applicability}
            </p>
          ) : null}
        </ContentPanel>
      ) : null}

      {detail.eligibility ? (
        <ContentPanel
          id="eligibility"
          title={
            lang === "hi"
              ? "पात्रता / लागू अभ्यर्थी"
              : "Eligibility / applicable candidates"
          }
        >
          <p className="jd-prose">{detail.eligibility}</p>
        </ContentPanel>
      ) : null}

      <InstructionsList
        id="documents"
        title={lang === "hi" ? "आवश्यक दस्तावेज़" : "Required documents"}
        items={detail.requiredDocuments}
        ordered={false}
      />

      <InstructionsList
        id="procedure"
        title={
          lang === "hi"
            ? "आवेदन / सत्यापन प्रक्रिया"
            : "Application or verification procedure"
        }
        items={detail.procedure}
      />

      {detail.validityRules ? (
        <ContentPanel
          id="validity"
          title={
            lang === "hi" ? "वैधता और नियम" : "Validity and applicable rules"
          }
        >
          <p className="jd-prose">{detail.validityRules}</p>
        </ContentPanel>
      ) : null}
    </ContentDetailShell>
  );
}
