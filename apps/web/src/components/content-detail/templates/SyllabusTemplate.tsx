import type { Lang } from "@/lib/i18n";
import type { SyllabusDetail } from "@/lib/content/types";
import { ContentDetailShell } from "../ContentDetailShell";
import { ContentPanel } from "../ContentPanel";
import { EmptyState } from "../EmptyState";
import { InformationTable } from "../InformationTable";
import { InstructionsList } from "../InstructionsList";

type Props = { detail: SyllabusDetail; lang?: Lang };

export function SyllabusTemplate({ detail, lang = "en" }: Props) {
  const hasStructured =
    detail.subjects.length > 0 ||
    Boolean(detail.examPattern) ||
    Boolean(detail.marksDistribution);

  return (
    <ContentDetailShell detail={detail} lang={lang}>
      <ContentPanel
        id="overview"
        title={lang === "hi" ? "पाठ्यक्रम अवलोकन" : "Syllabus overview"}
      >
        {detail.overview ? (
          <p className="jd-prose">{detail.overview}</p>
        ) : (
          <p className="jd-empty">
            {lang === "hi"
              ? "अवलोकन उपलब्ध नहीं है।"
              : "Overview is not available."}
          </p>
        )}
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
        </dl>
      </ContentPanel>

      {detail.subjects.length > 0 ? (
        <ContentPanel
          id="subjects"
          title={lang === "hi" ? "विषयवार पाठ्यक्रम" : "Subject-wise syllabus"}
        >
          {detail.subjects.map((subject) => (
            <div key={subject.name} className="cd-subject">
              <h3 className="cd-subject__name">{subject.name}</h3>
              {subject.marks || subject.notes ? (
                <p className="cd-subject__meta">
                  {[subject.marks && `Marks: ${subject.marks}`, subject.notes]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              ) : null}
              {subject.topics && subject.topics.length > 0 ? (
                <ul className="jd-ulist">
                  {subject.topics.map((topic) => (
                    <li key={topic.title}>
                      <strong>{topic.title}</strong>
                      {topic.details ? ` — ${topic.details}` : null}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
        </ContentPanel>
      ) : null}

      {detail.examPattern ? (
        <ContentPanel
          id="exam-pattern"
          title={lang === "hi" ? "परीक्षा पैटर्न" : "Exam pattern"}
        >
          <dl className="jd-facts">
            {detail.examPattern.duration ? (
              <div className="jd-fact">
                <dt>{lang === "hi" ? "अवधि" : "Duration"}</dt>
                <dd>{detail.examPattern.duration}</dd>
              </div>
            ) : null}
            {detail.examPattern.totalMarks ? (
              <div className="jd-fact">
                <dt>{lang === "hi" ? "कुल अंक" : "Total marks"}</dt>
                <dd>{detail.examPattern.totalMarks}</dd>
              </div>
            ) : null}
            {detail.examPattern.markingScheme ? (
              <div className="jd-fact">
                <dt>{lang === "hi" ? "अंकन योजना" : "Marking scheme"}</dt>
                <dd>{detail.examPattern.markingScheme}</dd>
              </div>
            ) : null}
            {detail.examPattern.negativeMarking ? (
              <div className="jd-fact">
                <dt>{lang === "hi" ? "नकारात्मक अंकन" : "Negative marking"}</dt>
                <dd>{detail.examPattern.negativeMarking}</dd>
              </div>
            ) : null}
          </dl>
          {detail.examPattern.structure ? (
            <p className="jd-prose" style={{ marginTop: "0.75rem" }}>
              {detail.examPattern.structure}
            </p>
          ) : null}
          {detail.examPattern.table ? (
            <div style={{ marginTop: "0.85rem" }}>
              <InformationTable table={detail.examPattern.table} />
            </div>
          ) : null}
        </ContentPanel>
      ) : null}

      {detail.marksDistribution ? (
        <ContentPanel
          id="marks"
          title={
            lang === "hi" ? "अंक वितरण" : "Subject-wise marks distribution"
          }
        >
          <InformationTable table={detail.marksDistribution} />
        </ContentPanel>
      ) : null}

      <InstructionsList
        id="instructions"
        title={
          lang === "hi" ? "लागू निर्देश" : "Applicable instructions"
        }
        items={detail.instructions}
      />

      {!hasStructured && detail.pdfOnly ? (
        <EmptyState
          title={lang === "hi" ? "संरचित पाठ्यक्रम" : "Structured syllabus"}
          message={
            lang === "hi"
              ? "इस सूचना में विषयवार पाठ्यक्रम प्रकाशित नहीं है। आधिकारिक PDF देखें।"
              : "Subject-wise syllabus details are not published in this notice. Refer to the official PDF."
          }
        />
      ) : null}

      {!hasStructured && !detail.pdfOnly ? (
        <EmptyState
          message={
            lang === "hi"
              ? "संरचित पाठ्यक्रम जानकारी उपलब्ध नहीं है।"
              : "Structured syllabus information is unavailable."
          }
        />
      ) : null}
    </ContentDetailShell>
  );
}
