import type { Lang } from "@/lib/i18n";
import type { AdmissionsDetail } from "@/lib/content/types";
import { ContentDetailShell } from "../ContentDetailShell";
import { ContentPanel } from "../ContentPanel";
import { InformationTable } from "../InformationTable";
import { InstructionsList } from "../InstructionsList";

type Props = { detail: AdmissionsDetail; lang?: Lang };

export function AdmissionsTemplate({ detail, lang = "en" }: Props) {
  return (
    <ContentDetailShell
      detail={detail}
      lang={lang}
      extraDates={[
        detail.applicationStart
          ? {
              label: lang === "hi" ? "आवेदन प्रारंभ" : "Application start",
              value: detail.applicationStart,
            }
          : { label: "", value: null },
        detail.applicationEnd
          ? {
              label: lang === "hi" ? "अंतिम तिथि" : "Last date",
              value: detail.applicationEnd,
              highlight: true,
            }
          : { label: "", value: null },
      ]}
    >
      <ContentPanel
        id="overview"
        title={lang === "hi" ? "प्रवेश अवलोकन" : "Admission overview"}
      >
        {detail.overview ? <p className="jd-prose">{detail.overview}</p> : null}
        <dl className="jd-facts" style={{ marginTop: "0.85rem" }}>
          {detail.institution ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "संस्थान" : "Institution"}</dt>
              <dd>{detail.institution}</dd>
            </div>
          ) : null}
          {detail.academicSession ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "सत्र" : "Session"}</dt>
              <dd>{detail.academicSession}</dd>
            </div>
          ) : null}
          {detail.applicationFee ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "शुल्क" : "Application fee"}</dt>
              <dd>{detail.applicationFee}</dd>
            </div>
          ) : null}
        </dl>
      </ContentPanel>

      {detail.courses.length > 0 ? (
        <ContentPanel
          id="courses"
          title={lang === "hi" ? "पाठ्यक्रम / कार्यक्रम" : "Courses and programmes"}
        >
          <div className="jd-table-wrap">
            <table className="jd-table">
              <thead>
                <tr>
                  <th scope="col">{lang === "hi" ? "पाठ्यक्रम" : "Course"}</th>
                  <th scope="col">{lang === "hi" ? "सीटें" : "Seats"}</th>
                  <th scope="col">
                    {lang === "hi" ? "पात्रता" : "Eligibility"}
                  </th>
                  <th scope="col">{lang === "hi" ? "शुल्क" : "Fee"}</th>
                </tr>
              </thead>
              <tbody>
                {detail.courses.map((c) => (
                  <tr key={c.name}>
                    <td>
                      {c.name}
                      {c.programme ? (
                        <span className="jd-check__meta">
                          {" "}
                          · {c.programme}
                        </span>
                      ) : null}
                      {c.notes ? (
                        <span className="jd-check__meta"> — {c.notes}</span>
                      ) : null}
                    </td>
                    <td>{c.seats ?? "—"}</td>
                    <td>{c.eligibility ?? "—"}</td>
                    <td>{c.fee ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ContentPanel>
      ) : null}

      {detail.eligibility ? (
        <ContentPanel
          id="eligibility"
          title={lang === "hi" ? "पात्रता मानदंड" : "Eligibility criteria"}
        >
          <p className="jd-prose">{detail.eligibility}</p>
        </ContentPanel>
      ) : null}

      {detail.seatsTable ? (
        <ContentPanel
          id="seats"
          title={
            lang === "hi"
              ? "सीटें / आरक्षण"
              : "Seat availability / reservation"
          }
        >
          <InformationTable table={detail.seatsTable} />
        </ContentPanel>
      ) : null}

      {detail.selectionProcess ? (
        <ContentPanel
          id="selection"
          title={
            lang === "hi" ? "चयन / मेरिट प्रक्रिया" : "Selection / merit process"
          }
        >
          <p className="jd-prose">{detail.selectionProcess}</p>
        </ContentPanel>
      ) : null}

      {detail.counsellingRounds.length > 0 ? (
        <ContentPanel
          id="counselling"
          title={
            lang === "hi" ? "काउंसलिंग राउंड" : "Counselling schedule and rounds"
          }
        >
          <div className="jd-table-wrap">
            <table className="jd-table">
              <thead>
                <tr>
                  <th scope="col">{lang === "hi" ? "राउंड" : "Round"}</th>
                  <th scope="col">{lang === "hi" ? "प्रारंभ" : "Start"}</th>
                  <th scope="col">{lang === "hi" ? "समाप्ति" : "End"}</th>
                  <th scope="col">{lang === "hi" ? "विवरण" : "Details"}</th>
                </tr>
              </thead>
              <tbody>
                {detail.counsellingRounds.map((r) => (
                  <tr key={r.name}>
                    <td>{r.name}</td>
                    <td>{r.startDate ?? "—"}</td>
                    <td>{r.endDate ?? "—"}</td>
                    <td>{r.details ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ContentPanel>
      ) : null}

      <InstructionsList
        id="documents"
        title={lang === "hi" ? "आवश्यक दस्तावेज़" : "Required documents"}
        items={detail.requiredDocuments}
        ordered={false}
      />
    </ContentDetailShell>
  );
}
