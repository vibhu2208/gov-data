import type { Lang } from "@/lib/i18n";
import type { ImportantInformationDetail } from "@/lib/content/types";
import { ContentDetailShell } from "../ContentDetailShell";
import { ContentPanel } from "../ContentPanel";
import { InstructionsList } from "../InstructionsList";

type Props = { detail: ImportantInformationDetail; lang?: Lang };

export function ImportantInformationTemplate({
  detail,
  lang = "en",
}: Props) {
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
        id="summary"
        title={lang === "hi" ? "सारांश" : "Information summary"}
      >
        {detail.overview ? (
          <div className="cd-actionable">
            <strong>{lang === "hi" ? "मुख्य बिंदु" : "Key point"}</strong>
            <p className="jd-prose">{detail.overview}</p>
          </div>
        ) : null}
        {detail.whoIsAffected ? (
          <div className="jd-subblock">
            <h3>{lang === "hi" ? "किस पर लागू" : "Who is affected"}</h3>
            <p className="jd-prose">{detail.whoIsAffected}</p>
          </div>
        ) : null}
      </ContentPanel>

      {detail.explanation ? (
        <ContentPanel
          id="explanation"
          title={
            lang === "hi"
              ? "घोषणा का विवरण"
              : "Explanation of the announcement"
          }
        >
          <p className="jd-prose">{detail.explanation}</p>
        </ContentPanel>
      ) : null}

      <InstructionsList
        id="what-to-do"
        title={
          lang === "hi"
            ? "पाठक को क्या करना है"
            : "What the reader needs to do"
        }
        items={detail.whatToDo}
      />

      {detail.eligibility ? (
        <ContentPanel
          id="applicability"
          title={
            lang === "hi" ? "पात्रता / प्रयोज्यता" : "Eligibility / applicability"
          }
        >
          <p className="jd-prose">{detail.eligibility}</p>
        </ContentPanel>
      ) : null}
    </ContentDetailShell>
  );
}
