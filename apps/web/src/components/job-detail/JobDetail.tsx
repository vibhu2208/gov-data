import type { ReactNode } from "react";
import Link from "next/link";
import {
  sectionVisibility,
  type JobDetailView,
} from "@/lib/job-detail";
import { formatDate } from "@/lib/jobs";
import { SITE_DISCLAIMER, SITE_NAME } from "@/lib/site";
import { copy, type Lang } from "@/lib/i18n";
import { JobDetailNav, type NavItem } from "./JobDetailNav";
import "@/styles/job-detail.css";

type Props = {
  view: JobDetailView;
  lang?: Lang;
  preview?: boolean;
};

const STATUS_LABEL: Record<
  JobDetailView["applicationStatus"],
  { en: string; hi: string }
> = {
  open: { en: "Applications open", hi: "आवेदन खुले हैं" },
  closed: { en: "Closed", hi: "बंद" },
  upcoming: { en: "Applications upcoming", hi: "आवेदन शीघ्र" },
  ended: { en: "Application ended", hi: "आवेदन समाप्त" },
  not_announced: { en: "Dates not announced", hi: "तिथियाँ घोषित नहीं" },
};

const SECTION_LABELS = {
  en: {
    onThisPage: "On this page",
    jumpTo: "Jump to section",
    overview: "Quick overview",
    dates: "Important dates",
    vacancies: "Vacancy details",
    eligibility: "Eligibility criteria",
    fees: "Application fee",
    salary: "Salary and pay scale",
    selection: "Selection process",
    exam: "Exam pattern and syllabus",
    howToApply: "How to apply",
    documents: "Documents required",
    links: "Important links",
    timeline: "Recruitment timeline",
    faqs: "Frequently asked questions",
    related: "Related updates",
    source: "Official source and disclaimer",
    education: "Educational qualification",
    minMarks: "Minimum marks / percentage",
    ageLimit: "Age limit",
    ageCutoff: "Age cut-off date",
    ageRelaxation: "Category-wise age relaxation",
    additional: "Additional requirements",
    payment: "Payment methods",
    exemptions: "Exemptions",
    refund: "Refund conditions",
    payLevel: "Pay level",
    allowances: "Allowances",
    negativeMarking: "Negative marking",
    structure: "Examination structure",
    syllabus: "Syllabus",
    mandatory: "Mandatory",
    conditional: "Conditional",
    external: "Official",
    previewNote: "Development preview — placeholder data only",
    advtNo: "Advertisement no.",
    notified: "Notification date",
    verified: "Last verified",
    home: "Home",
    jobs: "Jobs",
    subject: "Subject",
    questions: "Questions",
    marks: "Marks",
    duration: "Duration",
    category: "Category",
    amount: "Amount",
    note: "Note",
    event: "Event",
    date: "Date",
  },
  hi: {
    onThisPage: "इस पृष्ठ पर",
    jumpTo: "अनुभाग पर जाएँ",
    overview: "त्वरित अवलोकन",
    dates: "महत्वपूर्ण तिथियाँ",
    vacancies: "रिक्ति विवरण",
    eligibility: "पात्रता मानदंड",
    fees: "आवेदन शुल्क",
    salary: "वेतन और पे स्केल",
    selection: "चयन प्रक्रिया",
    exam: "परीक्षा पैटर्न और पाठ्यक्रम",
    howToApply: "आवेदन कैसे करें",
    documents: "आवश्यक दस्तावेज़",
    links: "महत्वपूर्ण लिंक",
    timeline: "भर्ती समयरेखा",
    faqs: "अक्सर पूछे जाने वाले प्रश्न",
    related: "संबंधित अपडेट",
    source: "आधिकारिक स्रोत और अस्वीकरण",
    education: "शैक्षणिक योग्यता",
    minMarks: "न्यूनतम अंक / प्रतिशत",
    ageLimit: "आयु सीमा",
    ageCutoff: "आयु कट-ऑफ तिथि",
    ageRelaxation: "श्रेणीवार आयु छूट",
    additional: "अतिरिक्त आवश्यकताएँ",
    payment: "भुगतान विधियाँ",
    exemptions: "छूट",
    refund: "रिफंड शर्तें",
    payLevel: "पे लेवल",
    allowances: "भत्ते",
    negativeMarking: "नकारात्मक अंकन",
    structure: "परीक्षा संरचना",
    syllabus: "पाठ्यक्रम",
    mandatory: "अनिवार्य",
    conditional: "सशर्त",
    external: "आधिकारिक",
    previewNote: "डेव प्रीव्यू — केवल प्लेसहोल्डर डेटा",
    advtNo: "विज्ञापन संख्या",
    notified: "अधिसूचना तिथि",
    verified: "अंतिम सत्यापन",
    home: "होम",
    jobs: "नौकरियाँ",
    subject: "विषय",
    questions: "प्रश्न",
    marks: "अंक",
    duration: "अवधि",
    category: "श्रेणी",
    amount: "राशि",
    note: "नोट",
    event: "घटना",
    date: "तिथि",
  },
} as const;

function Panel({
  id,
  title,
  children,
  lead,
}: {
  id: string;
  title: string;
  children: ReactNode;
  lead?: string;
}) {
  return (
    <section id={id} className="jd-panel" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="jd-panel__title">
        {title}
      </h2>
      {lead ? <p className="jd-panel__lead">{lead}</p> : null}
      {children}
    </section>
  );
}

function ExternalLink({
  href,
  children,
  className,
  primary,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  primary?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className ?? (primary ? "jd-btn jd-btn--primary" : "jd-btn jd-btn--secondary")}
    >
      <span>{children}</span>
      <span className="jd-btn__ext" aria-hidden="true">
        ↗
      </span>
    </a>
  );
}

export function JobDetail({ view, lang = "en", preview = false }: Props) {
  const t = copy[lang];
  const s = SECTION_LABELS[lang];
  const vis = sectionVisibility(view);
  const statusLabel = STATUS_LABEL[view.applicationStatus][lang];
  const homeHref = lang === "hi" ? "/?lang=hi" : "/";
  const jobsHref = lang === "hi" ? "/?tab=jobs&lang=hi" : "/?tab=jobs";

  const navItems: NavItem[] = [
    vis.overview && { id: "overview", label: s.overview },
    vis.importantDates && { id: "dates", label: s.dates },
    vis.vacancies && { id: "vacancies", label: s.vacancies },
    vis.eligibility && { id: "eligibility", label: s.eligibility },
    vis.fees && { id: "fees", label: s.fees },
    vis.salary && { id: "salary", label: s.salary },
    vis.selection && { id: "selection", label: s.selection },
    vis.exam && { id: "exam", label: s.exam },
    vis.howToApply && { id: "how-to-apply", label: s.howToApply },
    vis.documents && { id: "documents", label: s.documents },
    vis.links && { id: "links", label: s.links },
    vis.timeline && { id: "timeline", label: s.timeline },
    vis.faqs && { id: "faqs", label: s.faqs },
    vis.related && { id: "related", label: s.related },
    { id: "source", label: s.source },
  ].filter(Boolean) as NavItem[];

  const primaryApply = view.links.find((l) => l.primary || l.kind === "apply");
  const el = view.eligibility;

  return (
    <div className="jd">
      <div className="jd-shell">
        <nav aria-label="Breadcrumb">
          <ol className="jd-crumbs">
            <li>
              <Link href={homeHref}>{s.home}</Link>
            </li>
            <li className="jd-crumbs__sep" aria-hidden="true">
              /
            </li>
            <li>
              <Link href={jobsHref}>{s.jobs}</Link>
            </li>
            <li className="jd-crumbs__sep" aria-hidden="true">
              /
            </li>
            <li className="jd-crumbs__current" aria-current="page">
              {view.title.length > 64 ? `${view.title.slice(0, 64)}…` : view.title}
            </li>
          </ol>
        </nav>

        {preview && (
          <p className="jd-closed-banner" role="status">
            <strong>{s.previewNote}.</strong> Not a live government recruitment.
          </p>
        )}

        {(view.status === "closed" ||
          view.applicationStatus === "closed" ||
          view.applicationStatus === "ended") && (
          <div className="jd-closed-banner" role="status">
            <strong>{t.closed}.</strong>{" "}
            {lang === "hi"
              ? "यह सूचना आवेदन के लिए उपलब्ध नहीं है। आधिकारिक स्रोत पर जाँच करें।"
              : "This notice is no longer accepting applications. Verify on the official source."}
          </div>
        )}

        <header className="jd-header">
          <div className="jd-header__meta">
            <span
              className={`jd-badge jd-badge--${view.applicationStatus}`}
            >
              {statusLabel}
            </span>
          </div>
          <h1 className="jd-header__title">{view.title}</h1>
          {view.department && (
            <p className="jd-header__org">{view.department}</p>
          )}
          <div className="jd-header__facts">
            {view.advtNo && (
              <span>
                {s.advtNo}: <strong>{view.advtNo}</strong>
              </span>
            )}
            {view.notificationDate && (
              <span>
                {s.notified}: <strong>{view.notificationDate}</strong>
              </span>
            )}
            {view.verifiedAt && (
              <span>
                {s.verified}: <strong>{formatDate(view.verifiedAt)}</strong>
              </span>
            )}
          </div>
        </header>

        <div className="jd-layout">
          <div className="jd-main">
            {view.summary && (
              <section className="jd-panel" aria-label={t.summary}>
                <p className="jd-summary">{view.summary}</p>
              </section>
            )}

            {vis.overview && (
              <Panel id="overview" title={s.overview}>
                <dl className="jd-facts">
                  {view.overview.map((fact) => (
                    <div key={fact.key} className="jd-fact">
                      <dt>{fact.label}</dt>
                      <dd>{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </Panel>
            )}

            {vis.importantDates && (
              <Panel id="dates" title={s.dates}>
                <div className="jd-table-wrap">
                  <table className="jd-table">
                    <thead>
                      <tr>
                        <th scope="col">{s.event}</th>
                        <th scope="col">{s.date}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {view.importantDates.map((row) => (
                        <tr
                          key={row.label}
                          className={
                            row.approaching ? "jd-table__approaching" : undefined
                          }
                        >
                          <td>{row.label}</td>
                          <td>{row.value ?? "Not Announced"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            )}

            {vis.vacancies && (
              <Panel id="vacancies" title={s.vacancies}>
                {view.vacancyTables.map((table, idx) => (
                  <div key={table.title || idx} className="jd-stack">
                    {table.title && (
                      <p className="jd-table-caption">{table.title}</p>
                    )}
                    <div className="jd-table-wrap">
                      <table className="jd-table">
                        <thead>
                          <tr>
                            {table.columns.map((col) => (
                              <th key={col} scope="col">
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {table.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {table.columns.map((col) => (
                                <td key={col}>
                                  {row[col] == null || row[col] === ""
                                    ? "—"
                                    : String(row[col])}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </Panel>
            )}

            {vis.eligibility && (
              <Panel id="eligibility" title={s.eligibility}>
                {el.education && (
                  <div className="jd-subblock">
                    <h3>{s.education}</h3>
                    <p>{el.education}</p>
                  </div>
                )}
                {el.minMarks && (
                  <div className="jd-subblock">
                    <h3>{s.minMarks}</h3>
                    <p>{el.minMarks}</p>
                  </div>
                )}
                {el.ageLimit && (
                  <div className="jd-subblock">
                    <h3>{s.ageLimit}</h3>
                    <p>
                      {el.ageLimit}
                      {el.ageCutoff ? ` (${s.ageCutoff}: ${el.ageCutoff})` : ""}
                    </p>
                  </div>
                )}
                {!el.ageLimit && el.ageCutoff && (
                  <div className="jd-subblock">
                    <h3>{s.ageCutoff}</h3>
                    <p>{el.ageCutoff}</p>
                  </div>
                )}
                {el.ageRelaxation && (
                  <div className="jd-subblock">
                    <h3>{s.ageRelaxation}</h3>
                    <p>{el.ageRelaxation}</p>
                  </div>
                )}
                {el.additional && (
                  <div className="jd-subblock">
                    <h3>{s.additional}</h3>
                    <p>{el.additional}</p>
                  </div>
                )}
                {el.body && (
                  <div className="jd-subblock">
                    <p className="jd-prose">{el.body}</p>
                  </div>
                )}
              </Panel>
            )}

            {vis.fees && (
              <Panel id="fees" title={s.fees}>
                {view.fees.rows.length > 0 && (
                  <div className="jd-table-wrap">
                    <table className="jd-table">
                      <thead>
                        <tr>
                          <th scope="col">{s.category}</th>
                          <th scope="col">{s.amount}</th>
                          <th scope="col">{s.note}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {view.fees.rows.map((row) => (
                          <tr key={`${row.category}-${row.amount}`}>
                            <td>{row.category}</td>
                            <td>{row.amount}</td>
                            <td>{row.note || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {view.fees.paymentMethods && (
                  <div className="jd-subblock">
                    <h3>{s.payment}</h3>
                    <p>{view.fees.paymentMethods}</p>
                  </div>
                )}
                {view.fees.exemptions && (
                  <div className="jd-subblock">
                    <h3>{s.exemptions}</h3>
                    <p>{view.fees.exemptions}</p>
                  </div>
                )}
                {view.fees.refund && (
                  <div className="jd-subblock">
                    <h3>{s.refund}</h3>
                    <p>{view.fees.refund}</p>
                  </div>
                )}
              </Panel>
            )}

            {vis.salary && (
              <Panel id="salary" title={s.salary}>
                {view.salary.summary && (
                  <div className="jd-salary-card">
                    <strong>{view.salary.summary}</strong>
                  </div>
                )}
                {view.salary.payLevel && (
                  <div className="jd-subblock">
                    <h3>{s.payLevel}</h3>
                    <p>{view.salary.payLevel}</p>
                  </div>
                )}
                {view.salary.allowances && (
                  <div className="jd-subblock">
                    <h3>{s.allowances}</h3>
                    <p>{view.salary.allowances}</p>
                  </div>
                )}
                {view.salary.details && (
                  <div className="jd-subblock">
                    <p className="jd-prose">{view.salary.details}</p>
                  </div>
                )}
              </Panel>
            )}

            {vis.selection && (
              <Panel id="selection" title={s.selection}>
                <ol className="jd-olist">
                  {view.selectionSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </Panel>
            )}

            {vis.exam && (
              <Panel id="exam" title={s.exam}>
                {view.examPattern.structure && (
                  <p className="jd-prose" style={{ marginBottom: "0.85rem" }}>
                    {view.examPattern.structure}
                  </p>
                )}
                {view.examPattern.rows.length > 0 && (
                  <div className="jd-table-wrap">
                    <table className="jd-table">
                      <thead>
                        <tr>
                          <th scope="col">{s.subject}</th>
                          <th scope="col">{s.questions}</th>
                          <th scope="col">{s.marks}</th>
                          <th scope="col">{s.duration}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {view.examPattern.rows.map((row) => (
                          <tr key={row.subject}>
                            <td>{row.subject}</td>
                            <td>{row.questions || "—"}</td>
                            <td>{row.marks || "—"}</td>
                            <td>{row.duration || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {view.examPattern.negativeMarking && (
                  <div className="jd-subblock">
                    <h3>{s.negativeMarking}</h3>
                    <p>{view.examPattern.negativeMarking}</p>
                  </div>
                )}
                {view.examPattern.syllabus && (
                  <div className="jd-subblock">
                    <h3>{s.syllabus}</h3>
                    <p>{view.examPattern.syllabus}</p>
                  </div>
                )}
              </Panel>
            )}

            {vis.howToApply && (
              <Panel id="how-to-apply" title={s.howToApply}>
                <ol className="jd-olist">
                  {view.howToApply.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </Panel>
            )}

            {vis.documents && (
              <Panel id="documents" title={s.documents}>
                <ul className="jd-check">
                  {view.documents.map((doc) => (
                    <li key={doc.label}>
                      <span className="jd-check__mark" aria-hidden="true" />
                      <div>
                        <span>
                          {doc.label}
                          <span
                            className={`jd-pill ${
                              doc.mandatory !== false
                                ? "jd-pill--required"
                                : ""
                            }`}
                          >
                            {doc.mandatory !== false
                              ? s.mandatory
                              : s.conditional}
                          </span>
                        </span>
                        {doc.note && (
                          <span className="jd-check__meta">{doc.note}</span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </Panel>
            )}

            {vis.links && (
              <Panel id="links" title={s.links}>
                <div className="jd-links">
                  {view.links.map((link) => (
                    <ExternalLink
                      key={`${link.label}-${link.href}`}
                      href={link.href}
                      primary={Boolean(link.primary || link.kind === "apply")}
                      className={
                        link.primary || link.kind === "apply"
                          ? "jd-btn jd-btn--primary"
                          : "jd-btn jd-btn--secondary"
                      }
                    >
                      {link.label}
                    </ExternalLink>
                  ))}
                </div>
              </Panel>
            )}

            {vis.timeline && (
              <Panel id="timeline" title={s.timeline}>
                <ol className="jd-timeline">
                  {view.timeline.map((event, idx) => (
                    <li key={`${event.title}-${idx}`}>
                      {event.date && (
                        <span className="jd-timeline__date">{event.date}</span>
                      )}
                      <p className="jd-timeline__title">{event.title}</p>
                      {event.detail && (
                        <p className="jd-timeline__detail">{event.detail}</p>
                      )}
                    </li>
                  ))}
                </ol>
              </Panel>
            )}

            {vis.faqs && (
              <Panel id="faqs" title={s.faqs}>
                <div className="jd-faq">
                  {view.faqs.map((faq) => (
                    <details key={faq.q}>
                      <summary>{faq.q}</summary>
                      <p>{faq.a}</p>
                    </details>
                  ))}
                </div>
              </Panel>
            )}

            {vis.related && (
              <Panel id="related" title={s.related}>
                <ul className="jd-related">
                  {view.related.map((item) => (
                    <li key={item.slug}>
                      <Link href={item.href}>
                        <span className="jd-related__type">
                          {item.pageType.replace("_", " ")}
                        </span>
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </Panel>
            )}

            <Panel id="source" title={s.source}>
              <div className="jd-source">
                {view.sourceNotification && (
                  <p>
                    {lang === "hi" ? "स्रोत अधिसूचना" : "Source notification"}:{" "}
                    <a
                      href={view.sourceNotification}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {view.sourceNotification}
                    </a>
                  </p>
                )}
                {view.sourceWebsite && (
                  <p>
                    {lang === "hi"
                      ? "सत्यापित आधिकारिक वेबसाइट"
                      : "Verified official website"}
                    :{" "}
                    <a
                      href={view.sourceWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {view.sourceWebsite}
                    </a>
                  </p>
                )}
                {view.verifiedAt && (
                  <p>
                    {s.verified}: {formatDate(view.verifiedAt)}
                  </p>
                )}
                <div className="jd-disclaimer">
                  <strong>{SITE_NAME}</strong> {SITE_DISCLAIMER}
                </div>
              </div>
            </Panel>
          </div>

          <aside className="jd-sidebar" aria-label={s.onThisPage}>
            <JobDetailNav
              items={navItems}
              label={s.onThisPage}
              jumpLabel={s.jumpTo}
            />
            {(primaryApply || view.officialUrl) && (
              <div className="jd-panel">
                <h2 className="jd-panel__title">{t.officialLink}</h2>
                <div className="jd-links">
                  {primaryApply ? (
                    <ExternalLink href={primaryApply.href} primary>
                      {primaryApply.label}
                    </ExternalLink>
                  ) : view.officialUrl ? (
                    <ExternalLink href={view.officialUrl} primary>
                      {t.applyOfficial}
                    </ExternalLink>
                  ) : null}
                  {view.links
                    .filter((l) => l.kind === "notification")
                    .slice(0, 1)
                    .map((l) => (
                      <ExternalLink
                        key={l.href}
                        href={l.href}
                        className="jd-btn jd-btn--ghost"
                      >
                        {l.label}
                      </ExternalLink>
                    ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
