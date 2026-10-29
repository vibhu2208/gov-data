/**
 * Admin form helpers for the public job-detail field set.
 * Scalar / line fields are edited in the UI; complex structures stay as JSON strings.
 */

export type JobFormScalars = {
  // Dates
  notificationDate: string;
  startDate: string;
  lastDate: string;
  feeLastDate: string;
  correctionStart: string;
  correctionEnd: string;
  examDate: string;
  admitCardDate: string;
  resultDate: string;
  ageCutoffDate: string;
  // Vacancies
  vacanciesTotal: string;
  vacanciesUR: string;
  vacanciesOBC: string;
  vacanciesSC: string;
  vacanciesST: string;
  vacanciesEWS: string;
  // Eligibility
  qualification: string;
  educationalQualification: string;
  minMarks: string;
  ageMin: string;
  ageMax: string;
  ageLimit: string;
  ageRelaxation: string;
  additionalRequirements: string;
  eligibility: string;
  // Fees
  feeGeneral: string;
  feeOther: string;
  feePaymentMethods: string;
  feeExemptions: string;
  feeRefund: string;
  // Salary
  salary: string;
  payLevel: string;
  allowances: string;
  salaryDetails: string;
  applyMode: string;
  // Selection / apply (line lists)
  selectionStepsText: string;
  howToApplyStepsText: string;
  howToApply: string;
  // Exam
  negativeMarking: string;
  examStructure: string;
  syllabus: string;
  // Links (simple)
  notificationPdf: string;
  applyUrl: string;
  recruitmentWebsite: string;
  corrigendumUrl: string;
  syllabusUrl: string;
  admitCardUrl: string;
  answerKeyUrl: string;
  resultUrl: string;
  // Complex JSON editors
  vacancyTablesJson: string;
  feesJson: string;
  examPatternJson: string;
  documentsJson: string;
  linksJson: string;
  timelineJson: string;
  faqsJson: string;
  importantDatesJson: string;
};

export const EMPTY_JOB_FORM: JobFormScalars = {
  notificationDate: "",
  startDate: "",
  lastDate: "",
  feeLastDate: "",
  correctionStart: "",
  correctionEnd: "",
  examDate: "",
  admitCardDate: "",
  resultDate: "",
  ageCutoffDate: "",
  vacanciesTotal: "",
  vacanciesUR: "",
  vacanciesOBC: "",
  vacanciesSC: "",
  vacanciesST: "",
  vacanciesEWS: "",
  qualification: "",
  educationalQualification: "",
  minMarks: "",
  ageMin: "",
  ageMax: "",
  ageLimit: "",
  ageRelaxation: "",
  additionalRequirements: "",
  eligibility: "",
  feeGeneral: "",
  feeOther: "",
  feePaymentMethods: "",
  feeExemptions: "",
  feeRefund: "",
  salary: "",
  payLevel: "",
  allowances: "",
  salaryDetails: "",
  applyMode: "",
  selectionStepsText: "",
  howToApplyStepsText: "",
  howToApply: "",
  negativeMarking: "",
  examStructure: "",
  syllabus: "",
  notificationPdf: "",
  applyUrl: "",
  recruitmentWebsite: "",
  corrigendumUrl: "",
  syllabusUrl: "",
  admitCardUrl: "",
  answerKeyUrl: "",
  resultUrl: "",
  vacancyTablesJson: "",
  feesJson: "",
  examPatternJson: "",
  documentsJson: "",
  linksJson: "",
  timelineJson: "",
  faqsJson: "",
  importantDatesJson: "",
};

function str(v: unknown): string {
  if (v === null || v === undefined) return "";
  return String(v);
}

function numStr(v: unknown): string {
  if (v === null || v === undefined || v === "") return "";
  const n = Number(v);
  return Number.isFinite(n) ? String(n) : str(v);
}

function prettyJson(v: unknown): string {
  if (v === null || v === undefined || v === "") return "";
  try {
    return JSON.stringify(v, null, 2);
  } catch {
    return "";
  }
}

function linesFromArray(v: unknown): string {
  if (!Array.isArray(v)) {
    if (typeof v === "string") return v;
    return "";
  }
  return v
    .map((item) => {
      if (typeof item === "string") return item;
      if (item && typeof item === "object") {
        const o = item as Record<string, unknown>;
        return String(o.step || o.text || o.title || o.label || "").trim();
      }
      return "";
    })
    .filter(Boolean)
    .join("\n");
}

function parseLines(text: string): string[] | null {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.replace(/^\d+[\).\-\s]+/, "").trim())
    .filter(Boolean);
  return lines.length ? lines : null;
}

function parseJsonField(text: string, label: string): { ok: true; value: unknown } | { ok: false; error: string } {
  const t = text.trim();
  if (!t) return { ok: true, value: null };
  try {
    return { ok: true, value: JSON.parse(t) };
  } catch {
    return { ok: false, error: `${label} JSON is invalid` };
  }
}

function setIf(fields: Record<string, unknown>, key: string, value: unknown) {
  if (value === null || value === undefined || value === "") return;
  fields[key] = value;
}

function parseOptionalNumber(s: string): number | string | null {
  const t = s.trim();
  if (!t) return null;
  if (t === "Not Announced") return t;
  const n = Number(t);
  return Number.isFinite(n) ? n : t;
}

/** Map stored job.fields (+ legacy keys) into form state. */
export function fieldsToForm(fields: Record<string, unknown>): JobFormScalars {
  const f = fields || {};
  const selection =
    Array.isArray(f.selectionSteps) && f.selectionSteps.length
      ? f.selectionSteps
      : f.selection || f.selectionProcess;
  const howTo =
    Array.isArray(f.howToApplySteps) && f.howToApplySteps.length
      ? f.howToApplySteps
      : f.howToApply || f.applicationProcess || f.instructions;

  return {
    ...EMPTY_JOB_FORM,
    notificationDate: str(f.notificationDate || f.publishedDate),
    startDate: str(f.startDate || f.applicationStart),
    lastDate: str(f.lastDate || f.applicationEnd),
    feeLastDate: str(f.feeLastDate || f.feeEndDate),
    correctionStart: str(f.correctionStart),
    correctionEnd: str(f.correctionEnd),
    examDate: str(f.examDate),
    admitCardDate: str(f.admitCardDate),
    resultDate: str(f.resultDate),
    ageCutoffDate: str(f.ageCutoffDate),
    vacanciesTotal: numStr(f.vacanciesTotal ?? f.vacancies),
    vacanciesUR: numStr(f.vacanciesUR),
    vacanciesOBC: numStr(f.vacanciesOBC),
    vacanciesSC: numStr(f.vacanciesSC),
    vacanciesST: numStr(f.vacanciesST),
    vacanciesEWS: numStr(f.vacanciesEWS),
    qualification: str(f.qualification),
    educationalQualification: str(f.educationalQualification),
    minMarks: str(f.minMarks || f.minimumMarks || f.minimumPercentage),
    ageMin: numStr(f.ageMin),
    ageMax: numStr(f.ageMax),
    ageLimit: str(f.ageLimit),
    ageRelaxation: str(f.ageRelaxation || f.categoryAgeRelaxation),
    additionalRequirements: str(f.additionalRequirements || f.postRequirements),
    eligibility: str(f.eligibility || f.eligibilityText),
    feeGeneral: numStr(f.feeGeneral ?? f.applicationFee ?? f.fee),
    feeOther: numStr(f.feeOther),
    feePaymentMethods: str(f.feePaymentMethods || f.paymentMethods),
    feeExemptions: str(f.feeExemptions || f.exemptions),
    feeRefund: str(f.feeRefund || f.refundPolicy),
    salary: str(f.salary || f.payScale || f.salaryRange),
    payLevel: str(f.payLevel),
    allowances: str(f.allowances),
    salaryDetails: str(f.salaryDetails),
    applyMode: str(f.applyMode || f.applicationMode),
    selectionStepsText: linesFromArray(selection),
    howToApplyStepsText: linesFromArray(howTo),
    howToApply: typeof howTo === "string" ? howTo : "",
    negativeMarking: str(f.negativeMarking),
    examStructure: str(f.examStructure || f.examDetails),
    syllabus: str(f.syllabus || f.syllabusText),
    notificationPdf: str(f.notificationPdf || f.notificationUrl),
    applyUrl: str(f.applyUrl || f.applicationUrl || f.applyLink),
    recruitmentWebsite: str(f.recruitmentWebsite || f.websiteUrl),
    corrigendumUrl: str(f.corrigendumUrl),
    syllabusUrl: str(f.syllabusUrl),
    admitCardUrl: str(f.admitCardUrl),
    answerKeyUrl: str(f.answerKeyUrl),
    resultUrl: str(f.resultUrl),
    vacancyTablesJson: prettyJson(f.vacancyTables ?? f.vacanciesByPost ?? f.vacancyDetails),
    feesJson: prettyJson(f.fees),
    examPatternJson: prettyJson(f.examPattern ?? f.examSubjects),
    documentsJson: prettyJson(f.documents ?? f.documentsRequired),
    linksJson: prettyJson(f.links ?? f.importantLinks),
    timelineJson: prettyJson(f.timeline ?? f.updates),
    faqsJson: prettyJson(f.faqs),
    importantDatesJson: prettyJson(f.importantDates),
  };
}

/** Build job.fields object from form state. Preserves unknown keys from previous fields. */
export function formToFields(
  form: JobFormScalars,
  previous: Record<string, unknown> = {}
): { fields: Record<string, unknown> } | { error: string } {
  const fields: Record<string, unknown> = { ...previous };

  // Drop keys we manage so cleared inputs remove them
  const managed = [
    "notificationDate",
    "publishedDate",
    "startDate",
    "applicationStart",
    "lastDate",
    "applicationEnd",
    "feeLastDate",
    "feeEndDate",
    "correctionStart",
    "correctionEnd",
    "examDate",
    "admitCardDate",
    "resultDate",
    "ageCutoffDate",
    "vacanciesTotal",
    "vacancies",
    "vacanciesUR",
    "vacanciesOBC",
    "vacanciesSC",
    "vacanciesST",
    "vacanciesEWS",
    "qualification",
    "educationalQualification",
    "minMarks",
    "minimumMarks",
    "minimumPercentage",
    "ageMin",
    "ageMax",
    "ageLimit",
    "ageRelaxation",
    "categoryAgeRelaxation",
    "additionalRequirements",
    "postRequirements",
    "eligibility",
    "eligibilityText",
    "feeGeneral",
    "applicationFee",
    "fee",
    "feeOther",
    "feePaymentMethods",
    "paymentMethods",
    "feeExemptions",
    "exemptions",
    "feeRefund",
    "refundPolicy",
    "salary",
    "payScale",
    "salaryRange",
    "payLevel",
    "allowances",
    "salaryDetails",
    "applyMode",
    "applicationMode",
    "selectionSteps",
    "selection",
    "selectionProcess",
    "howToApplySteps",
    "howToApply",
    "applicationProcess",
    "instructions",
    "negativeMarking",
    "examStructure",
    "examDetails",
    "syllabus",
    "syllabusText",
    "notificationPdf",
    "notificationUrl",
    "applyUrl",
    "applicationUrl",
    "applyLink",
    "recruitmentWebsite",
    "websiteUrl",
    "corrigendumUrl",
    "syllabusUrl",
    "admitCardUrl",
    "answerKeyUrl",
    "resultUrl",
    "vacancyTables",
    "vacanciesByPost",
    "vacancyDetails",
    "fees",
    "examPattern",
    "examSubjects",
    "documents",
    "documentsRequired",
    "links",
    "importantLinks",
    "timeline",
    "updates",
    "faqs",
    "importantDates",
  ];
  for (const k of managed) delete fields[k];

  setIf(fields, "notificationDate", form.notificationDate.trim() || null);
  setIf(fields, "startDate", form.startDate.trim() || null);
  setIf(fields, "lastDate", form.lastDate.trim() || null);
  setIf(fields, "feeLastDate", form.feeLastDate.trim() || null);
  setIf(fields, "correctionStart", form.correctionStart.trim() || null);
  setIf(fields, "correctionEnd", form.correctionEnd.trim() || null);
  setIf(fields, "examDate", form.examDate.trim() || null);
  setIf(fields, "admitCardDate", form.admitCardDate.trim() || null);
  setIf(fields, "resultDate", form.resultDate.trim() || null);
  setIf(fields, "ageCutoffDate", form.ageCutoffDate.trim() || null);

  const vacTotal = parseOptionalNumber(form.vacanciesTotal);
  if (vacTotal !== null) fields.vacanciesTotal = vacTotal;
  for (const [key, val] of [
    ["vacanciesUR", form.vacanciesUR],
    ["vacanciesOBC", form.vacanciesOBC],
    ["vacanciesSC", form.vacanciesSC],
    ["vacanciesST", form.vacanciesST],
    ["vacanciesEWS", form.vacanciesEWS],
    ["ageMin", form.ageMin],
    ["ageMax", form.ageMax],
    ["feeGeneral", form.feeGeneral],
    ["feeOther", form.feeOther],
  ] as const) {
    const n = parseOptionalNumber(val);
    if (n !== null) fields[key] = n;
  }

  setIf(fields, "qualification", form.qualification.trim() || null);
  setIf(fields, "educationalQualification", form.educationalQualification.trim() || null);
  setIf(fields, "minMarks", form.minMarks.trim() || null);
  setIf(fields, "ageLimit", form.ageLimit.trim() || null);
  setIf(fields, "ageRelaxation", form.ageRelaxation.trim() || null);
  setIf(fields, "additionalRequirements", form.additionalRequirements.trim() || null);
  setIf(fields, "eligibility", form.eligibility.trim() || null);
  setIf(fields, "feePaymentMethods", form.feePaymentMethods.trim() || null);
  setIf(fields, "feeExemptions", form.feeExemptions.trim() || null);
  setIf(fields, "feeRefund", form.feeRefund.trim() || null);
  setIf(fields, "salary", form.salary.trim() || null);
  setIf(fields, "payLevel", form.payLevel.trim() || null);
  setIf(fields, "allowances", form.allowances.trim() || null);
  setIf(fields, "salaryDetails", form.salaryDetails.trim() || null);
  setIf(fields, "applyMode", form.applyMode.trim() || null);
  setIf(fields, "negativeMarking", form.negativeMarking.trim() || null);
  setIf(fields, "examStructure", form.examStructure.trim() || null);
  setIf(fields, "syllabus", form.syllabus.trim() || null);
  setIf(fields, "notificationPdf", form.notificationPdf.trim() || null);
  setIf(fields, "applyUrl", form.applyUrl.trim() || null);
  setIf(fields, "recruitmentWebsite", form.recruitmentWebsite.trim() || null);
  setIf(fields, "corrigendumUrl", form.corrigendumUrl.trim() || null);
  setIf(fields, "syllabusUrl", form.syllabusUrl.trim() || null);
  setIf(fields, "admitCardUrl", form.admitCardUrl.trim() || null);
  setIf(fields, "answerKeyUrl", form.answerKeyUrl.trim() || null);
  setIf(fields, "resultUrl", form.resultUrl.trim() || null);

  const selectionSteps = parseLines(form.selectionStepsText);
  if (selectionSteps) fields.selectionSteps = selectionSteps;

  const howSteps = parseLines(form.howToApplyStepsText);
  if (howSteps) fields.howToApplySteps = howSteps;
  else if (form.howToApply.trim()) fields.howToApply = form.howToApply.trim();

  const jsonPairs: Array<[keyof JobFormScalars, string, string]> = [
    ["vacancyTablesJson", "vacancyTables", "Vacancy tables"],
    ["feesJson", "fees", "Fees table"],
    ["examPatternJson", "examPattern", "Exam pattern"],
    ["documentsJson", "documents", "Documents"],
    ["linksJson", "links", "Links"],
    ["timelineJson", "timeline", "Timeline"],
    ["faqsJson", "faqs", "FAQs"],
    ["importantDatesJson", "importantDates", "Important dates"],
  ];

  for (const [formKey, fieldKey, label] of jsonPairs) {
    const parsed = parseJsonField(form[formKey], label);
    if (!parsed.ok) return { error: parsed.error };
    if (parsed.value !== null) fields[fieldKey] = parsed.value;
  }

  return { fields };
}

/** Flatten extracted notice.aiFields into the same shape as job.fields when possible. */
export function normalizeExtractedFields(
  aiFields: Record<string, unknown> | null | undefined
): Record<string, unknown> {
  if (!aiFields || typeof aiFields !== "object") return {};
  // Already mapped by scraper (_map_to_job_fields) — keep as-is, drop internal keys
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(aiFields)) {
    if (k === "_raw" || k === "fieldPages" || k === "conflict") continue;
    if (v === null || v === undefined || v === "") continue;
    out[k] = v;
  }
  return out;
}

/** Merge extracted into current form; overwrite=false only fills empty form fields. */
export function mergeExtractedIntoForm(
  form: JobFormScalars,
  extracted: Record<string, unknown>,
  overwrite: boolean
): JobFormScalars {
  const extractedForm = fieldsToForm(extracted);
  const next = { ...form };
  for (const key of Object.keys(EMPTY_JOB_FORM) as Array<keyof JobFormScalars>) {
    const incoming = extractedForm[key];
    if (!incoming) continue;
    if (overwrite || !String(next[key] || "").trim()) {
      next[key] = incoming;
    }
  }
  return next;
}

export type ExtractedRow = { key: string; value: string };

export function extractedRows(extracted: Record<string, unknown>): ExtractedRow[] {
  return Object.entries(extracted)
    .filter(([, v]) => v !== null && v !== undefined && v !== "")
    .map(([key, value]) => ({
      key,
      value:
        typeof value === "object" ? JSON.stringify(value, null, 2) : String(value),
    }));
}

export type JobImportPayload = {
  title?: string;
  department?: string | null;
  advtNo?: string | null;
  officialUrl?: string | null;
  summary?: string | null;
  pageType?: string;
  fields: Record<string, unknown>;
};

/**
 * Accepts either:
 * - a fields object: { "lastDate": "...", "vacanciesTotal": 100 }
 * - a wrapped job object: { "title": "...", "fields": { ... } }
 * - AI extraction shape (same as notice.aiFields)
 */
export function parseJobImportJson(
  raw: string
): { ok: true; data: JobImportPayload } | { ok: false; error: string } {
  const text = raw.trim();
  if (!text) return { ok: false, error: "Paste JSON first" };
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: "Invalid JSON — check commas and quotes" };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, error: "JSON must be an object" };
  }
  const o = parsed as Record<string, unknown>;

  if (o.fields && typeof o.fields === "object" && !Array.isArray(o.fields)) {
    return {
      ok: true,
      data: {
        title: o.title != null ? String(o.title) : undefined,
        department:
          o.department === null
            ? null
            : o.department != null
              ? String(o.department)
              : undefined,
        advtNo:
          o.advtNo === null ? null : o.advtNo != null ? String(o.advtNo) : undefined,
        officialUrl:
          o.officialUrl === null
            ? null
            : o.officialUrl != null
              ? String(o.officialUrl)
              : undefined,
        summary:
          o.summary === null
            ? null
            : o.summary != null
              ? String(o.summary)
              : undefined,
        pageType: o.pageType != null ? String(o.pageType) : undefined,
        fields: o.fields as Record<string, unknown>,
      },
    };
  }

  // Treat whole object as fields (AI extract / flat fields JSON)
  const fields = { ...o };
  delete fields._raw;
  delete fields.fieldPages;
  const meta: JobImportPayload = { fields };
  if (typeof fields.title === "string") {
    meta.title = fields.title;
    delete fields.title;
  }
  if (typeof fields.postName === "string") {
    meta.title = meta.title || fields.postName;
  }
  if (fields.department != null) {
    meta.department = String(fields.department);
  }
  if (fields.advtNo != null) {
    meta.advtNo = String(fields.advtNo);
  }
  if (fields.officialUrl != null) {
    meta.officialUrl = String(fields.officialUrl);
  }
  if (fields.summary != null) {
    meta.summary = String(fields.summary);
  }
  if (fields.pageType != null) {
    meta.pageType = String(fields.pageType);
  }
  return { ok: true, data: meta };
}
