"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { JsonFormatModal } from "@/components/admin/JsonFormatModal";
import { ParentRecruitmentLinker } from "@/components/admin/ParentRecruitmentLinker";
import {
  EMPTY_JOB_FORM,
  extractedRows,
  fieldsToForm,
  formToFields,
  mergeExtractedIntoForm,
  normalizeExtractedFields,
  parseJobImportJson,
  type JobFormScalars,
} from "@/lib/admin/job-form";
import { getPublishJsonExampleString } from "@/lib/admin/publish-json-by-type";

type Notice = {
  id: string;
  title: string;
  url: string;
  extractedText: string | null;
  aiFields: Record<string, unknown> | null;
  aiConfidence: number | null;
  pdfS3Key: string | null;
  status: string;
  publishedDate: string | null;
};

type LinkedRecruitment = {
  id: string;
  recruitment: {
    id: string;
    slug: string;
    title: string;
    department: string | null;
    advtNo: string | null;
    status: string;
  };
};

type JobDetail = {
  id: string;
  slug: string;
  title: string;
  department: string | null;
  advtNo: string | null;
  status: string;
  pageType: string;
  officialUrl: string | null;
  summary: string | null;
  fields: Record<string, unknown>;
  notices: Notice[];
  linkedRecruitments?: LinkedRecruitment[];
  parentJobId?: string | null;
  validationFlags: Array<{
    id: string;
    field: string;
    severity: string;
    message: string;
    resolved: boolean;
  }>;
};

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {hint ? <p className="mt-1 text-xs text-[var(--muted)]">{hint}</p> : null}
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="card space-y-3">
      <h2 className="font-semibold text-lg">{title}</h2>
      {children}
    </section>
  );
}

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [job, setJob] = useState<JobDetail | null>(null);
  const [msg, setMsg] = useState("");
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [advtNo, setAdvtNo] = useState("");
  const [officialUrl, setOfficialUrl] = useState("");
  const [summary, setSummary] = useState("");
  const [pageType, setPageType] = useState("job");
  const [form, setForm] = useState<JobFormScalars>(EMPTY_JOB_FORM);
  const [showRawJson, setShowRawJson] = useState(false);
  const [rawJson, setRawJson] = useState("{}");
  const [activeNoticeId, setActiveNoticeId] = useState<string | null>(null);
  const [showJsonImport, setShowJsonImport] = useState(false);
  const [importJsonText, setImportJsonText] = useState("");
  const [formatOpen, setFormatOpen] = useState(false);
  const [recruitmentIds, setRecruitmentIds] = useState<string[]>([]);

  function setFormField<K extends keyof JobFormScalars>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function load() {
    const res = await fetch(`/api/admin/jobs/${id}`);
    const data = await res.json();
    if (!res.ok) return;
    const j = data.job as JobDetail;
    setJob(j);
    setTitle(j.title);
    setDepartment(j.department || "");
    setAdvtNo(j.advtNo || "");
    setOfficialUrl(j.officialUrl || "");
    setSummary(j.summary || "");
    setPageType(j.pageType || "job");
    const fields = (j.fields || {}) as Record<string, unknown>;
    setForm(fieldsToForm(fields));
    setRawJson(JSON.stringify(fields, null, 2));
    const linked = j.linkedRecruitments || [];
    setRecruitmentIds(
      linked.length
        ? linked.map((l) => l.recruitment.id)
        : j.parentJobId
          ? [j.parentJobId]
          : []
    );
    if (j.notices?.length) {
      setActiveNoticeId((prev) => prev || j.notices[0].id);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const activeNotice = useMemo(
    () => job?.notices.find((n) => n.id === activeNoticeId) || job?.notices[0] || null,
    [job, activeNoticeId]
  );

  const extracted = useMemo(
    () => normalizeExtractedFields(activeNotice?.aiFields || null),
    [activeNotice]
  );
  const extractedList = useMemo(() => extractedRows(extracted), [extracted]);

  async function save(
    extra: Record<string, unknown> = {},
    override?: {
      title?: string;
      department?: string | null;
      advtNo?: string | null;
      officialUrl?: string | null;
      summary?: string | null;
      pageType?: string;
      fields?: Record<string, unknown>;
    }
  ) {
    setMsg("");
    let fields: Record<string, unknown>;

    if (override?.fields) {
      fields = override.fields;
    } else if (showRawJson) {
      try {
        fields = JSON.parse(rawJson);
      } catch {
        setMsg("Raw fields JSON is invalid");
        return;
      }
    } else {
      const built = formToFields(form, (job?.fields as Record<string, unknown>) || {});
      if ("error" in built) {
        setMsg(built.error);
        return;
      }
      fields = built.fields;
    }

    const res = await fetch(`/api/admin/jobs/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: override?.title ?? title,
        department:
          override?.department !== undefined
            ? override.department
            : department || null,
        advtNo:
          override?.advtNo !== undefined ? override.advtNo : advtNo || null,
        officialUrl:
          override?.officialUrl !== undefined
            ? override.officialUrl
            : officialUrl || null,
        summary:
          override?.summary !== undefined ? override.summary : summary || null,
        pageType: override?.pageType ?? pageType,
        fields,
        recruitmentIds:
          (override?.pageType ?? pageType) !== "job" ? recruitmentIds : [],
        ...extra,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      const flagText = data.flags
        ? data.flags.map((f: { message: string }) => f.message).join("; ")
        : "";
      setMsg((data.error || "Save failed") + (flagText ? `: ${flagText}` : ""));
      return;
    }
    setMsg("Saved.");
    await load();
    if (extra.status === "published") router.push("/admin/jobs");
  }

  function applyExtracted(overwrite: boolean) {
    if (!Object.keys(extracted).length) {
      setMsg("No extracted AI fields on this notice.");
      return;
    }
    setForm((f) => mergeExtractedIntoForm(f, extracted, overwrite));
    if (extracted.officialUrl && (overwrite || !officialUrl)) {
      setOfficialUrl(String(extracted.officialUrl));
    }
    if (extracted.department && (overwrite || !department)) {
      setDepartment(String(extracted.department));
    }
    if (extracted.advtNo && (overwrite || !advtNo)) {
      setAdvtNo(String(extracted.advtNo));
    }
    if (extracted.postName && (overwrite || !title)) {
      setTitle(String(extracted.postName));
    }
    setMsg(
      overwrite
        ? "Applied extracted values (overwrote matching fields)."
        : "Filled empty fields from extraction."
    );
  }

  function fillFormFromJson():
    | { ok: true; data: ReturnType<typeof parseJobImportJson> & { ok: true } }
    | { ok: false } {
    const parsed = parseJobImportJson(importJsonText);
    if (!parsed.ok) {
      setMsg(parsed.error);
      return { ok: false };
    }
    const d = parsed.data;
    if (d.title) setTitle(d.title);
    if (d.department !== undefined) setDepartment(d.department || "");
    if (d.advtNo !== undefined) setAdvtNo(d.advtNo || "");
    if (d.officialUrl !== undefined) setOfficialUrl(d.officialUrl || "");
    if (d.summary !== undefined) setSummary(d.summary || "");
    if (d.pageType) setPageType(d.pageType);
    setForm(fieldsToForm(d.fields));
    setRawJson(JSON.stringify(d.fields, null, 2));
    setShowRawJson(false);
    setMsg("Form filled from JSON. Review fields, then Save or Publish to website.");
    return { ok: true, data: parsed };
  }

  async function applyJsonAndPublish() {
    const filled = fillFormFromJson();
    if (!filled.ok) return;
    const d = filled.data.data;
    await save(
      { status: "published" },
      {
        title: d.title ?? title,
        department: d.department !== undefined ? d.department : department || null,
        advtNo: d.advtNo !== undefined ? d.advtNo : advtNo || null,
        officialUrl:
          d.officialUrl !== undefined ? d.officialUrl : officialUrl || null,
        summary: d.summary !== undefined ? d.summary : summary || null,
        pageType: d.pageType ?? pageType,
        fields: d.fields,
      }
    );
  }

  if (!job) return <p className="text-[var(--muted)]">Loading…</p>;

  return (
    <div className="space-y-6">
      <JsonFormatModal
        open={formatOpen}
        onClose={() => setFormatOpen(false)}
        initialPageType={pageType}
        onUseFormat={(json) => {
          setImportJsonText(json);
          setShowJsonImport(true);
        }}
      />
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold">
            {job.title}
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Status: {job.status} · slug: {job.slug}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setFormatOpen(true)}
          >
            JSON format
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setShowJsonImport((v) => !v);
              if (!importJsonText) {
                setImportJsonText(
                  JSON.stringify(
                    {
                      title,
                      department: department || null,
                      advtNo: advtNo || null,
                      officialUrl: officialUrl || null,
                      summary: summary || null,
                      pageType,
                      fields: job.fields || {},
                    },
                    null,
                    2
                  )
                );
              }
            }}
          >
            Fill from JSON
          </button>
          <button type="button" className="btn btn-primary" onClick={() => save()}>
            Save draft
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => save({ status: "review" })}
          >
            Mark review
          </button>
          <button
            type="button"
            className="btn btn-ok"
            onClick={() => save({ status: "published" })}
          >
            Publish to website
          </button>
          {job.status === "published" || job.status === "closed" ? (
            <a
              className="btn btn-ghost"
              href={`/jobs/${job.slug}`}
              target="_blank"
              rel="noreferrer"
            >
              View public page
            </a>
          ) : null}
        </div>
      </header>
      {msg && <p className="text-sm text-[var(--ok)]">{msg}</p>}

      {showJsonImport && (
        <Section title="Fill fields from JSON">
          <p className="text-sm text-[var(--muted)]">
            Paste a fields object, AI extraction JSON, or a wrapped object with{" "}
            <code>title</code>, <code>officialUrl</code>, and <code>fields</code>. Then
            publish when ready.
          </p>
          <textarea
            className="field min-h-56 font-mono text-xs"
            value={importJsonText}
            onChange={(e) => setImportJsonText(e.target.value)}
            spellCheck={false}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => fillFormFromJson()}
            >
              Apply JSON to form
            </button>
            <button
              type="button"
              className="btn btn-ok"
              onClick={() => applyJsonAndPublish()}
            >
              Apply JSON &amp; publish
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setFormatOpen(true)}
            >
              JSON format
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() =>
                setImportJsonText(getPublishJsonExampleString(pageType))
              }
            >
              Load full template
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowJsonImport(false)}
            >
              Close
            </button>
          </div>
        </Section>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,1fr)]">
        <div className="space-y-4">
          <Section title="Core details">
            <Field label="Title">
              <input
                className="field"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </Field>
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Department / organisation">
                <input
                  className="field"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                />
              </Field>
              <Field label="Advertisement number">
                <input
                  className="field"
                  value={advtNo}
                  onChange={(e) => setAdvtNo(e.target.value)}
                />
              </Field>
              <Field label="Page type">
                <select
                  className="field"
                  value={pageType}
                  onChange={(e) => setPageType(e.target.value)}
                >
                  <option value="job">Job</option>
                  <option value="admit_card">Admit card</option>
                  <option value="result">Result</option>
                  <option value="answer_key">Answer key</option>
                  <option value="syllabus">Syllabus</option>
                  <option value="notice">Notice</option>
                  <option value="admissions">Admissions</option>
                  <option value="certificate">Certificate</option>
                  <option value="outsourcing">Outsourcing job</option>
                  <option value="important_information">
                    Important information
                  </option>
                </select>
              </Field>
              <Field label="Application mode">
                <input
                  className="field"
                  value={form.applyMode}
                  onChange={(e) => setFormField("applyMode", e.target.value)}
                  placeholder="Online / Offline"
                />
              </Field>
            </div>
            <Field label="Official URL" hint="Required to publish. Must be the verified official source.">
              <input
                className="field"
                value={officialUrl}
                onChange={(e) => setOfficialUrl(e.target.value)}
              />
            </Field>
            <Field label="Summary (shown near top of public page)">
              <textarea
                className="field min-h-24"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
            </Field>
          </Section>

          {pageType !== "job" ? (
            <ParentRecruitmentLinker
              linked={job.linkedRecruitments || []}
              onChange={setRecruitmentIds}
            />
          ) : null}

          <Section title="Important dates">
            <div className="grid gap-3 md:grid-cols-2">
              {(
                [
                  ["notificationDate", "Notification date"],
                  ["startDate", "Application start"],
                  ["lastDate", "Last date to apply"],
                  ["feeLastDate", "Fee payment last date"],
                  ["correctionStart", "Correction start"],
                  ["correctionEnd", "Correction end"],
                  ["examDate", "Exam date (or Not Announced)"],
                  ["admitCardDate", "Admit card date"],
                  ["resultDate", "Result date"],
                  ["ageCutoffDate", "Age cut-off date"],
                ] as Array<[keyof JobFormScalars, string]>
              ).map(([key, label]) => (
                <Field key={key} label={label} hint="Prefer YYYY-MM-DD">
                  <input
                    className="field"
                    value={form[key]}
                    onChange={(e) => setFormField(key, e.target.value)}
                  />
                </Field>
              ))}
            </div>
            <Field
              label="Custom important dates (JSON)"
              hint='Optional array: [{"label":"…","date":"YYYY-MM-DD"}] or {"notAnnounced":true}'
            >
              <textarea
                className="field min-h-24 font-mono text-xs"
                value={form.importantDatesJson}
                onChange={(e) => setFormField("importantDatesJson", e.target.value)}
              />
            </Field>
          </Section>

          <Section title="Vacancy details">
            <div className="grid gap-3 md:grid-cols-3">
              {(
                [
                  ["vacanciesTotal", "Total vacancies"],
                  ["vacanciesUR", "UR"],
                  ["vacanciesOBC", "OBC"],
                  ["vacanciesSC", "SC"],
                  ["vacanciesST", "ST"],
                  ["vacanciesEWS", "EWS"],
                ] as Array<[keyof JobFormScalars, string]>
              ).map(([key, label]) => (
                <Field key={key} label={label}>
                  <input
                    className="field"
                    value={form[key]}
                    onChange={(e) => setFormField(key, e.target.value)}
                  />
                </Field>
              ))}
            </div>
            <Field
              label="Post-wise / custom vacancy tables (JSON)"
              hint='[{"title":"Post-wise","columns":["Post","Total"],"rows":[{"Post":"…","Total":10}]}]'
            >
              <textarea
                className="field min-h-28 font-mono text-xs"
                value={form.vacancyTablesJson}
                onChange={(e) => setFormField("vacancyTablesJson", e.target.value)}
              />
            </Field>
          </Section>

          <Section title="Eligibility criteria">
            <Field label="Qualification (short, for overview)">
              <input
                className="field"
                value={form.qualification}
                onChange={(e) => setFormField("qualification", e.target.value)}
              />
            </Field>
            <Field label="Educational qualification (detail)">
              <textarea
                className="field min-h-20"
                value={form.educationalQualification}
                onChange={(e) =>
                  setFormField("educationalQualification", e.target.value)
                }
              />
            </Field>
            <Field label="Minimum marks / percentage">
              <input
                className="field"
                value={form.minMarks}
                onChange={(e) => setFormField("minMarks", e.target.value)}
              />
            </Field>
            <div className="grid gap-3 md:grid-cols-3">
              <Field label="Age min">
                <input
                  className="field"
                  value={form.ageMin}
                  onChange={(e) => setFormField("ageMin", e.target.value)}
                />
              </Field>
              <Field label="Age max">
                <input
                  className="field"
                  value={form.ageMax}
                  onChange={(e) => setFormField("ageMax", e.target.value)}
                />
              </Field>
              <Field label="Age limit (free text)">
                <input
                  className="field"
                  value={form.ageLimit}
                  onChange={(e) => setFormField("ageLimit", e.target.value)}
                />
              </Field>
            </div>
            <Field label="Category-wise age relaxation">
              <textarea
                className="field min-h-20"
                value={form.ageRelaxation}
                onChange={(e) => setFormField("ageRelaxation", e.target.value)}
              />
            </Field>
            <Field label="Additional / post-specific requirements">
              <textarea
                className="field min-h-20"
                value={form.additionalRequirements}
                onChange={(e) =>
                  setFormField("additionalRequirements", e.target.value)
                }
              />
            </Field>
            <Field label="Eligibility summary">
              <textarea
                className="field min-h-20"
                value={form.eligibility}
                onChange={(e) => setFormField("eligibility", e.target.value)}
              />
            </Field>
          </Section>

          <Section title="Application fee">
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Fee general (₹)">
                <input
                  className="field"
                  value={form.feeGeneral}
                  onChange={(e) => setFormField("feeGeneral", e.target.value)}
                />
              </Field>
              <Field label="Fee other / reserved (₹)">
                <input
                  className="field"
                  value={form.feeOther}
                  onChange={(e) => setFormField("feeOther", e.target.value)}
                />
              </Field>
            </div>
            <Field
              label="Category-wise fees (JSON)"
              hint='[{"category":"General","amount":100,"note":"…"}]'
            >
              <textarea
                className="field min-h-24 font-mono text-xs"
                value={form.feesJson}
                onChange={(e) => setFormField("feesJson", e.target.value)}
              />
            </Field>
            <Field label="Payment methods">
              <textarea
                className="field min-h-16"
                value={form.feePaymentMethods}
                onChange={(e) => setFormField("feePaymentMethods", e.target.value)}
              />
            </Field>
            <Field label="Exemptions">
              <textarea
                className="field min-h-16"
                value={form.feeExemptions}
                onChange={(e) => setFormField("feeExemptions", e.target.value)}
              />
            </Field>
            <Field label="Refund conditions">
              <textarea
                className="field min-h-16"
                value={form.feeRefund}
                onChange={(e) => setFormField("feeRefund", e.target.value)}
              />
            </Field>
          </Section>

          <Section title="Salary and pay scale">
            <Field label="Salary / pay scale summary">
              <input
                className="field"
                value={form.salary}
                onChange={(e) => setFormField("salary", e.target.value)}
              />
            </Field>
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Pay level">
                <input
                  className="field"
                  value={form.payLevel}
                  onChange={(e) => setFormField("payLevel", e.target.value)}
                />
              </Field>
              <Field label="Allowances">
                <input
                  className="field"
                  value={form.allowances}
                  onChange={(e) => setFormField("allowances", e.target.value)}
                />
              </Field>
            </div>
            <Field label="Salary details">
              <textarea
                className="field min-h-16"
                value={form.salaryDetails}
                onChange={(e) => setFormField("salaryDetails", e.target.value)}
              />
            </Field>
          </Section>

          <Section title="Selection process">
            <Field label="Selection stages" hint="One stage per line (shown as numbered list)">
              <textarea
                className="field min-h-28"
                value={form.selectionStepsText}
                onChange={(e) => setFormField("selectionStepsText", e.target.value)}
                placeholder={"Computer Based Exam\nDocument verification"}
              />
            </Field>
          </Section>

          <Section title="Exam pattern and syllabus">
            <Field
              label="Exam pattern table (JSON)"
              hint='[{"subject":"…","questions":"25","marks":"50","duration":"2 hours"}]'
            >
              <textarea
                className="field min-h-28 font-mono text-xs"
                value={form.examPatternJson}
                onChange={(e) => setFormField("examPatternJson", e.target.value)}
              />
            </Field>
            <Field label="Negative marking">
              <input
                className="field"
                value={form.negativeMarking}
                onChange={(e) => setFormField("negativeMarking", e.target.value)}
              />
            </Field>
            <Field label="Examination structure">
              <textarea
                className="field min-h-16"
                value={form.examStructure}
                onChange={(e) => setFormField("examStructure", e.target.value)}
              />
            </Field>
            <Field label="Syllabus notes">
              <textarea
                className="field min-h-16"
                value={form.syllabus}
                onChange={(e) => setFormField("syllabus", e.target.value)}
              />
            </Field>
          </Section>

          <Section title="How to apply">
            <Field label="Steps" hint="One step per line">
              <textarea
                className="field min-h-32"
                value={form.howToApplyStepsText}
                onChange={(e) => setFormField("howToApplyStepsText", e.target.value)}
              />
            </Field>
            <Field label="How to apply (paragraph fallback)">
              <textarea
                className="field min-h-16"
                value={form.howToApply}
                onChange={(e) => setFormField("howToApply", e.target.value)}
              />
            </Field>
          </Section>

          <Section title="Documents required">
            <Field
              label="Documents (JSON)"
              hint='[{"label":"Photo","mandatory":true},{"label":"Caste certificate","mandatory":false,"note":"If applicable"}]'
            >
              <textarea
                className="field min-h-28 font-mono text-xs"
                value={form.documentsJson}
                onChange={(e) => setFormField("documentsJson", e.target.value)}
              />
            </Field>
          </Section>

          <Section title="Important links">
            <div className="grid gap-3 md:grid-cols-2">
              {(
                [
                  ["notificationPdf", "Notification PDF URL"],
                  ["applyUrl", "Official apply URL"],
                  ["recruitmentWebsite", "Recruitment website"],
                  ["corrigendumUrl", "Corrigendum URL"],
                  ["syllabusUrl", "Syllabus URL"],
                  ["admitCardUrl", "Admit card URL"],
                  ["answerKeyUrl", "Answer key URL"],
                  ["resultUrl", "Result URL"],
                ] as Array<[keyof JobFormScalars, string]>
              ).map(([key, label]) => (
                <Field key={key} label={label}>
                  <input
                    className="field"
                    value={form[key]}
                    onChange={(e) => setFormField(key, e.target.value)}
                  />
                </Field>
              ))}
            </div>
            <Field
              label="Links list (JSON)"
              hint='[{"label":"Apply","href":"https://…","kind":"apply","primary":true}]'
            >
              <textarea
                className="field min-h-24 font-mono text-xs"
                value={form.linksJson}
                onChange={(e) => setFormField("linksJson", e.target.value)}
              />
            </Field>
          </Section>

          <Section title="Timeline and FAQs">
            <Field
              label="Timeline / updates (JSON)"
              hint='[{"date":"YYYY-MM-DD","title":"…","detail":"…"}]'
            >
              <textarea
                className="field min-h-24 font-mono text-xs"
                value={form.timelineJson}
                onChange={(e) => setFormField("timelineJson", e.target.value)}
              />
            </Field>
            <Field
              label="FAQs (JSON)"
              hint='[{"q":"…","a":"…"}]'
            >
              <textarea
                className="field min-h-28 font-mono text-xs"
                value={form.faqsJson}
                onChange={(e) => setFormField("faqsJson", e.target.value)}
              />
            </Field>
          </Section>

          <Section title="Advanced raw fields JSON">
            <label className="flex items-center gap-2 text-sm text-[var(--muted)]">
              <input
                type="checkbox"
                checked={showRawJson}
                onChange={(e) => {
                  if (e.target.checked) {
                    const built = formToFields(
                      form,
                      (job.fields as Record<string, unknown>) || {}
                    );
                    if ("fields" in built) {
                      setRawJson(JSON.stringify(built.fields, null, 2));
                    }
                  } else {
                    try {
                      setForm(fieldsToForm(JSON.parse(rawJson)));
                    } catch {
                      /* keep form */
                    }
                  }
                  setShowRawJson(e.target.checked);
                }}
              />
              Edit raw JSON instead of form (overrides form on save when checked)
            </label>
            {showRawJson && (
              <textarea
                className="field min-h-56 font-mono text-xs"
                value={rawJson}
                onChange={(e) => setRawJson(e.target.value)}
              />
            )}
          </Section>

          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={() => save()}>
              Save draft
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => save({ status: "review" })}
            >
              Mark review
            </button>
            <button
              type="button"
              className="btn btn-ok"
              onClick={() => save({ status: "published" })}
            >
              Publish to website
            </button>
          </div>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-20 xl:self-start">
          <Section title="Validation flags">
            {job.validationFlags.length === 0 && (
              <p className="text-sm text-[var(--muted)]">None</p>
            )}
            <ul className="space-y-1 text-sm">
              {job.validationFlags.map((f) => (
                <li
                  key={f.id}
                  style={{
                    color:
                      f.severity === "red"
                        ? "var(--danger)"
                        : f.severity === "amber"
                          ? "var(--warn)"
                          : undefined,
                  }}
                >
                  [{f.severity}] {f.field}: {f.message}
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Extracted data (from notice)">
            {job.notices.length === 0 && (
              <p className="text-sm text-[var(--muted)]">
                No notices linked. Link a scraped notice to see AI extraction and PDF text.
              </p>
            )}
            {job.notices.length > 1 && (
              <Field label="Notice">
                <select
                  className="field"
                  value={activeNotice?.id || ""}
                  onChange={(e) => setActiveNoticeId(e.target.value)}
                >
                  {job.notices.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.title}
                    </option>
                  ))}
                </select>
              </Field>
            )}
            {activeNotice && (
              <>
                <a
                  href={activeNotice.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-[var(--accent)] underline"
                >
                  {activeNotice.title}
                </a>
                <p className="text-xs text-[var(--muted)]">
                  Status: {activeNotice.status}
                  {activeNotice.aiConfidence != null
                    ? ` · AI confidence: ${Math.round(activeNotice.aiConfidence * 100)}%`
                    : ""}
                  {activeNotice.pdfS3Key ? ` · ${activeNotice.pdfS3Key}` : ""}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => applyExtracted(false)}
                    disabled={!extractedList.length}
                  >
                    Fill empty fields
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => applyExtracted(true)}
                    disabled={!extractedList.length}
                  >
                    Overwrite from extraction
                  </button>
                </div>
                {extractedList.length === 0 ? (
                  <p className="text-sm text-[var(--muted)]">
                    No structured AI fields yet. PDF text is below for manual entry.
                  </p>
                ) : (
                  <div className="max-h-80 overflow-auto rounded-lg border border-[var(--border)]">
                    <table className="w-full text-left text-xs">
                      <thead className="sticky top-0 bg-[#0c121a]">
                        <tr>
                          <th className="p-2 font-semibold text-[var(--muted)]">Field</th>
                          <th className="p-2 font-semibold text-[var(--muted)]">Extracted</th>
                        </tr>
                      </thead>
                      <tbody>
                        {extractedList.map((row) => (
                          <tr key={row.key} className="border-t border-[var(--border)]">
                            <td className="align-top p-2 font-mono text-[var(--accent)]">
                              {row.key}
                            </td>
                            <td className="align-top whitespace-pre-wrap p-2">
                              {row.value}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </Section>

          <Section title="PDF / extracted text">
            {!activeNotice && (
              <p className="text-sm text-[var(--muted)]">No notice selected.</p>
            )}
            {activeNotice && (
              <pre className="max-h-[32rem] overflow-auto whitespace-pre-wrap rounded-lg bg-[#0c121a] p-3 text-xs leading-relaxed">
                {activeNotice.extractedText || "(no extracted text yet)"}
              </pre>
            )}
            {job.notices.length > 1 && (
              <div className="space-y-3 border-t border-[var(--border)] pt-3">
                <p className="text-xs text-[var(--muted)]">All linked notices</p>
                {job.notices.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    className="block w-full rounded-lg border border-[var(--border)] px-3 py-2 text-left text-sm hover:border-[var(--accent)]"
                    onClick={() => setActiveNoticeId(n.id)}
                  >
                    <div className="font-medium">{n.title}</div>
                    <div className="text-xs text-[var(--muted)]">{n.status}</div>
                  </button>
                ))}
              </div>
            )}
          </Section>
        </aside>
      </div>
    </div>
  );
}
