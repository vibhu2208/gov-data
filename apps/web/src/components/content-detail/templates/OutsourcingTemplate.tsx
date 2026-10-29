import type { Lang } from "@/lib/i18n";
import type { OutsourcingDetail } from "@/lib/content/types";
import { ContentDetailShell } from "../ContentDetailShell";
import { ContentPanel } from "../ContentPanel";

type Props = { detail: OutsourcingDetail; lang?: Lang };

export function OutsourcingTemplate({ detail, lang = "en" }: Props) {
  return (
    <ContentDetailShell
      detail={detail}
      lang={lang}
      extraDates={detail.importantDates}
    >
      <ContentPanel
        id="overview"
        title={lang === "hi" ? "नौकरी अवलोकन" : "Job overview"}
      >
        {detail.overview ? <p className="jd-prose">{detail.overview}</p> : null}
        <p className="cd-status-note" role="note">
          {lang === "hi"
            ? "आउटसोर्स भूमिकाएँ स्थायी सरकारी पद नहीं मानी जातीं जब तक आधिकारिक सूचना में स्पष्ट न हो।"
            : "Outsourced roles are not assumed to be permanent government posts unless the notice states otherwise."}
        </p>
        <div className="cd-org-split" style={{ marginTop: "0.85rem" }}>
          {detail.hiringOrganization ? (
            <div className="cd-org-card">
              <dl>
                <dt>
                  {lang === "hi" ? "नियोक्ता संगठन" : "Hiring organization"}
                </dt>
                <dd>{detail.hiringOrganization}</dd>
              </dl>
            </div>
          ) : null}
          {detail.outsourcingAgency ? (
            <div className="cd-org-card">
              <dl>
                <dt>
                  {lang === "hi"
                    ? "आउटसोर्सिंग एजेंसी"
                    : "Outsourcing agency / manpower provider"}
                </dt>
                <dd>{detail.outsourcingAgency}</dd>
              </dl>
            </div>
          ) : null}
        </div>
      </ContentPanel>

      <ContentPanel
        id="post"
        title={lang === "hi" ? "पद विवरण" : "Post details"}
      >
        <dl className="jd-facts">
          {detail.postName ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "पद" : "Post"}</dt>
              <dd>{detail.postName}</dd>
            </div>
          ) : null}
          {detail.vacancies ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "रिक्तियाँ" : "Vacancies"}</dt>
              <dd>{detail.vacancies}</dd>
            </div>
          ) : null}
          {detail.location ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "स्थान" : "Location"}</dt>
              <dd>{detail.location}</dd>
            </div>
          ) : null}
          {detail.employmentType ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "रोजगार प्रकार" : "Employment type"}</dt>
              <dd>{detail.employmentType}</dd>
            </div>
          ) : null}
          {detail.contractDuration ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "अनुबंध अवधि" : "Contract duration"}</dt>
              <dd>{detail.contractDuration}</dd>
            </div>
          ) : null}
          {detail.salary ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "वेतन / पारिश्रमिक" : "Salary / remuneration"}</dt>
              <dd>{detail.salary}</dd>
            </div>
          ) : null}
        </dl>
      </ContentPanel>

      {(detail.qualification ||
        detail.experience ||
        detail.ageCriteria) && (
        <ContentPanel
          id="eligibility"
          title={
            lang === "hi"
              ? "योग्यता, अनुभव और आयु"
              : "Qualification, experience and age"
          }
        >
          {detail.qualification ? (
            <div className="jd-subblock">
              <h3>{lang === "hi" ? "योग्यता" : "Qualification"}</h3>
              <p className="jd-prose">{detail.qualification}</p>
            </div>
          ) : null}
          {detail.experience ? (
            <div className="jd-subblock">
              <h3>{lang === "hi" ? "अनुभव" : "Experience"}</h3>
              <p className="jd-prose">{detail.experience}</p>
            </div>
          ) : null}
          {detail.ageCriteria ? (
            <div className="jd-subblock">
              <h3>{lang === "hi" ? "आयु मानदंड" : "Age criteria"}</h3>
              <p className="jd-prose">{detail.ageCriteria}</p>
            </div>
          ) : null}
        </ContentPanel>
      )}

      <ContentPanel
        id="application"
        title={lang === "hi" ? "आवेदन विवरण" : "Application details"}
      >
        <dl className="jd-facts">
          {detail.applicationMethod ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "विधि" : "Method"}</dt>
              <dd>{detail.applicationMethod}</dd>
            </div>
          ) : null}
          {detail.applicationFee ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "शुल्क" : "Fee"}</dt>
              <dd>{detail.applicationFee}</dd>
            </div>
          ) : null}
          {detail.applicationStart ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "प्रारंभ" : "Start"}</dt>
              <dd>{detail.applicationStart}</dd>
            </div>
          ) : null}
          {detail.applicationEnd ? (
            <div className="jd-fact">
              <dt>{lang === "hi" ? "अंतिम तिथि" : "Last date"}</dt>
              <dd>{detail.applicationEnd}</dd>
            </div>
          ) : null}
        </dl>
      </ContentPanel>

      {detail.selectionProcess ? (
        <ContentPanel
          id="selection"
          title={lang === "hi" ? "चयन प्रक्रिया" : "Selection process"}
        >
          <p className="jd-prose">{detail.selectionProcess}</p>
        </ContentPanel>
      ) : null}
    </ContentDetailShell>
  );
}
