import type { Lang } from "@/lib/i18n";
import type { ResultDetail } from "@/lib/content/types";
import { ContentDetailShell } from "../ContentDetailShell";
import { ContentPanel } from "../ContentPanel";
import { DocumentDownloadList } from "../DocumentDownloadList";
import { EmptyState } from "../EmptyState";
import { InformationTable } from "../InformationTable";

type Props = { detail: ResultDetail; lang?: Lang };

export function ResultTemplate({ detail, lang = "en" }: Props) {
  const isDeclared = detail.resultStatus === "declared";
  const separateDocs = [
    detail.resultLink,
    detail.scorecardOrLogin,
    detail.cutoff?.document,
    detail.meritList,
  ].filter((d): d is NonNullable<typeof d> => Boolean(d));

  return (
    <ContentDetailShell
      detail={detail}
      lang={lang}
      extraDates={
        detail.declarationDate
          ? [
              {
                label: lang === "hi" ? "घोषणा तिथि" : "Declaration date",
                value: detail.declarationDate,
                highlight: true,
              },
            ]
          : []
      }
    >
      <ContentPanel
        id="overview"
        title={lang === "hi" ? "परिणाम अवलोकन" : "Result announcement overview"}
      >
        {detail.overview ? (
          <p className="jd-prose">{detail.overview}</p>
        ) : null}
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
          <div className="jd-fact">
            <dt>{lang === "hi" ? "स्थिति" : "Result status"}</dt>
            <dd>
              {detail.resultStatus === "declared"
                ? lang === "hi"
                  ? "घोषित"
                  : "Declared"
                : detail.resultStatus === "expected"
                  ? lang === "hi"
                    ? "अपेक्षित"
                    : "Expected"
                  : lang === "hi"
                    ? "अभी घोषित नहीं"
                    : "Not announced"}
            </dd>
          </div>
        </dl>
      </ContentPanel>

      {!isDeclared ? (
        <EmptyState
          title={lang === "hi" ? "परिणाम घोषित नहीं" : "Result not declared"}
          message={
            lang === "hi"
              ? "स्रोत द्वारा परिणाम घोषित की पुष्टि नहीं हुई है। तिथियाँ या अंक गढ़े नहीं गए हैं।"
              : "The source has not confirmed that this result is declared. Dates or marks have not been invented."
          }
        />
      ) : (
        <DocumentDownloadList
          id="result-links"
          title={lang === "hi" ? "परिणाम लिंक" : "Result links"}
          documents={separateDocs}
          emptyLabel={
            lang === "hi"
              ? "आधिकारिक परिणाम लिंक अभी उपलब्ध नहीं है।"
              : "Official result link is not available yet."
          }
        />
      )}

      {detail.cutoff ? (
        <ContentPanel
          id="cutoff"
          title={lang === "hi" ? "कट-ऑफ अंक" : "Cut-off marks"}
        >
          {detail.cutoff.summary ? (
            <p className="jd-prose">{detail.cutoff.summary}</p>
          ) : null}
          {detail.cutoff.table ? (
            <div style={{ marginTop: "0.75rem" }}>
              <InformationTable table={detail.cutoff.table} />
            </div>
          ) : null}
          {!detail.cutoff.summary &&
          !detail.cutoff.table &&
          !detail.cutoff.document ? (
            <p className="jd-empty">
              {lang === "hi"
                ? "कट-ऑफ विवरण प्रकाशित नहीं है।"
                : "Cut-off details are not published."}
            </p>
          ) : null}
        </ContentPanel>
      ) : null}

      {detail.nextStage ? (
        <ContentPanel
          id="next-stage"
          title={lang === "hi" ? "अगला चरण" : "Next-stage information"}
        >
          {detail.nextStage.title ? (
            <p className="jd-prose">
              <strong>{detail.nextStage.title}</strong>
            </p>
          ) : null}
          {detail.nextStage.date ? (
            <p className="cd-status-note">
              {lang === "hi" ? "तिथि" : "Date"}: {detail.nextStage.date}
            </p>
          ) : null}
          {detail.nextStage.details ? (
            <p className="jd-prose">{detail.nextStage.details}</p>
          ) : null}
        </ContentPanel>
      ) : null}
    </ContentDetailShell>
  );
}
