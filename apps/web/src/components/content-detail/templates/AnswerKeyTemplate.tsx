import type { Lang } from "@/lib/i18n";
import type { AnswerKeyDetail } from "@/lib/content/types";
import { ContentDetailShell } from "../ContentDetailShell";
import { ContentPanel } from "../ContentPanel";
import { DocumentDownloadList } from "../DocumentDownloadList";

type Props = { detail: AnswerKeyDetail; lang?: Lang };

export function AnswerKeyTemplate({ detail, lang = "en" }: Props) {
  const keyDocs = [
    detail.answerKeyLink,
    detail.responseSheetLink,
    detail.finalOrRevisedLink,
  ].filter((d): d is NonNullable<typeof d> => Boolean(d));

  return (
    <ContentDetailShell
      detail={detail}
      lang={lang}
      extraDates={[
        detail.releaseDate
          ? {
              label: lang === "hi" ? "रिलीज़ तिथि" : "Release date",
              value: detail.releaseDate,
            }
          : { label: "", value: null },
        detail.objectionWindow?.endDate
          ? {
              label:
                lang === "hi" ? "आपत्ति अंतिम तिथि" : "Objection deadline",
              value: detail.objectionWindow.endDate,
              highlight: true,
            }
          : { label: "", value: null },
      ]}
    >
      <ContentPanel
        id="overview"
        title={lang === "hi" ? "उत्तर कुंजी अवलोकन" : "Answer key overview"}
      >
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
          {detail.paper ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "पेपर" : "Paper"}</dt>
              <dd>{detail.paper}</dd>
            </div>
          ) : null}
          {detail.shift ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "शिफ्ट" : "Shift"}</dt>
              <dd>{detail.shift}</dd>
            </div>
          ) : null}
          {detail.keyType ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "प्रकार" : "Key type"}</dt>
              <dd>
                <span className={`cd-key-type cd-key-type--${detail.keyType}`}>
                  {detail.keyType}
                </span>
              </dd>
            </div>
          ) : null}
        </dl>
      </ContentPanel>

      <DocumentDownloadList
        id="answer-key-docs"
        title={lang === "hi" ? "उत्तर कुंजी और शीट" : "Answer key and sheets"}
        documents={keyDocs}
      />

      {detail.papers.length > 0 ? (
        <ContentPanel
          id="papers"
          title={
            lang === "hi"
              ? "पेपर / शिफ्ट / संशोधन"
              : "Papers, shifts and revisions"
          }
        >
          <div className="jd-table-wrap">
            <table className="jd-table">
              <thead>
                <tr>
                  <th scope="col">{lang === "hi" ? "पेपर" : "Paper"}</th>
                  <th scope="col">{lang === "hi" ? "शिफ्ट" : "Shift"}</th>
                  <th scope="col">{lang === "hi" ? "प्रकार" : "Type"}</th>
                  <th scope="col">{lang === "hi" ? "तिथि" : "Date"}</th>
                  <th scope="col">{lang === "hi" ? "लिंक" : "Link"}</th>
                </tr>
              </thead>
              <tbody>
                {detail.papers.map((p, idx) => (
                  <tr key={`${p.paper}-${idx}`}>
                    <td>{p.paper}</td>
                    <td>{p.shift ?? "—"}</td>
                    <td>
                      {p.keyType ? (
                        <span className={`cd-key-type cd-key-type--${p.keyType}`}>
                          {p.keyType}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>{p.releaseDate ?? "—"}</td>
                    <td>
                      {p.href ? (
                        <a
                          href={p.href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {lang === "hi" ? "आधिकारिक PDF" : "Official PDF"}
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ContentPanel>
      ) : null}

      {detail.objectionWindow ? (
        <ContentPanel
          id="objection"
          title={
            lang === "hi" ? "आपत्ति / चुनौती विंडो" : "Objection / challenge window"
          }
        >
          <dl className="jd-facts">
            {detail.objectionWindow.startDate ? (
              <div className="jd-fact">
                <dt>{lang === "hi" ? "प्रारंभ" : "Starts"}</dt>
                <dd>{detail.objectionWindow.startDate}</dd>
              </div>
            ) : null}
            {detail.objectionWindow.endDate ? (
              <div className="jd-fact">
                <dt>{lang === "hi" ? "अंतिम तिथि" : "Deadline"}</dt>
                <dd>{detail.objectionWindow.endDate}</dd>
              </div>
            ) : null}
            {detail.objectionWindow.fee ? (
              <div className="jd-fact">
                <dt>{lang === "hi" ? "शुल्क" : "Fee"}</dt>
                <dd>{detail.objectionWindow.fee}</dd>
              </div>
            ) : null}
          </dl>
          {detail.objectionWindow.paymentConditions ? (
            <p className="jd-prose" style={{ marginTop: "0.75rem" }}>
              {detail.objectionWindow.paymentConditions}
            </p>
          ) : null}
          {detail.objectionWindow.instructions?.length ? (
            <div className="jd-subblock" style={{ marginTop: "0.75rem" }}>
              <h3>
                {lang === "hi"
                  ? "आपत्ति जमा निर्देश"
                  : "Objection submission instructions"}
              </h3>
              <ol className="jd-olist">
                {detail.objectionWindow.instructions.map((item) => (
                  <li key={item.text}>{item.text}</li>
                ))}
              </ol>
            </div>
          ) : null}
        </ContentPanel>
      ) : null}
    </ContentDetailShell>
  );
}
