/**
 * Form field definitions for manual entry by page type.
 * Nested structures (subjects, courses, papers, etc.) are filled via JSON.
 */
import type { AppPageType } from "@/lib/content/page-types";

export type ManualFieldDef = {
  key: string;
  label: string;
  placeholder?: string;
  multiline?: boolean;
};

export const MANUAL_ENTRY_FIELDS: Record<AppPageType, ManualFieldDef[]> = {
  job: [
    { key: "notificationDate", label: "Notification date (YYYY-MM-DD)" },
    { key: "startDate", label: "Application start (YYYY-MM-DD)" },
    { key: "lastDate", label: "Last date to apply (YYYY-MM-DD)" },
    { key: "examDate", label: "Exam date", placeholder: "YYYY-MM-DD or Not Announced" },
    { key: "vacanciesTotal", label: "Total vacancies" },
    { key: "qualification", label: "Qualification" },
    { key: "ageMin", label: "Age min" },
    { key: "ageMax", label: "Age max" },
    { key: "feeGeneral", label: "Fee general (₹)" },
    { key: "salary", label: "Salary / pay scale" },
    { key: "applyMode", label: "Application mode", placeholder: "Online / Offline" },
  ],
  syllabus: [
    { key: "contentStatus", label: "Status", placeholder: "released / upcoming" },
    { key: "examName", label: "Exam name" },
    { key: "examinationStage", label: "Examination stage", placeholder: "Tier-I" },
    { key: "publicationDate", label: "Publication date (YYYY-MM-DD)" },
    { key: "duration", label: "Exam duration" },
    { key: "totalMarks", label: "Total marks" },
    { key: "markingScheme", label: "Marking scheme", multiline: true },
    { key: "negativeMarking", label: "Negative marking" },
    { key: "overview", label: "Syllabus overview", multiline: true },
  ],
  result: [
    {
      key: "resultStatus",
      label: "Result status",
      placeholder: "declared / expected / not_announced",
    },
    { key: "examName", label: "Exam name" },
    { key: "examinationStage", label: "Examination stage" },
    { key: "declarationDate", label: "Declaration date (YYYY-MM-DD)" },
    { key: "publicationDate", label: "Publication date (YYYY-MM-DD)" },
    { key: "overview", label: "Result overview", multiline: true },
    { key: "cutoffSummary", label: "Cut-off summary", multiline: true },
  ],
  admit_card: [
    {
      key: "releaseStatus",
      label: "Release status",
      placeholder: "released / upcoming / not_announced",
    },
    { key: "examName", label: "Exam name" },
    { key: "examinationStage", label: "Examination stage" },
    { key: "examDate", label: "Exam date (YYYY-MM-DD)" },
    { key: "examTime", label: "Exam time" },
    { key: "examShift", label: "Shift" },
    { key: "releaseDate", label: "Release date (YYYY-MM-DD)" },
    { key: "overview", label: "Overview", multiline: true },
    { key: "centreInfo", label: "Centre / city info", multiline: true },
  ],
  answer_key: [
    {
      key: "keyType",
      label: "Key type",
      placeholder: "provisional / final / revised",
    },
    { key: "examName", label: "Exam name" },
    { key: "examinationStage", label: "Examination stage" },
    { key: "paper", label: "Paper" },
    { key: "shift", label: "Shift" },
    { key: "releaseDate", label: "Release date (YYYY-MM-DD)" },
    { key: "overview", label: "Overview", multiline: true },
  ],
  admissions: [
    { key: "contentStatus", label: "Status", placeholder: "upcoming / available / closed" },
    { key: "institution", label: "Institution / university" },
    { key: "academicSession", label: "Academic session", placeholder: "2026-27" },
    { key: "applicationStart", label: "Application start (YYYY-MM-DD)" },
    { key: "applicationEnd", label: "Application end (YYYY-MM-DD)" },
    { key: "applicationFee", label: "Application fee" },
    { key: "eligibility", label: "Eligibility", multiline: true },
    { key: "selectionProcess", label: "Selection / merit process", multiline: true },
    { key: "overview", label: "Overview", multiline: true },
  ],
  certificate: [
    { key: "contentStatus", label: "Status", placeholder: "available / closed" },
    { key: "certificateType", label: "Certificate type", placeholder: "Income / Caste / EWS / …" },
    { key: "purpose", label: "Purpose", multiline: true },
    { key: "applicability", label: "Applicability", multiline: true },
    { key: "eligibility", label: "Eligibility", multiline: true },
    { key: "applicationDeadline", label: "Application deadline (YYYY-MM-DD)" },
    { key: "applicationFee", label: "Fee" },
    { key: "validityRules", label: "Validity / rules", multiline: true },
    { key: "overview", label: "Overview", multiline: true },
  ],
  outsourcing: [
    { key: "contentStatus", label: "Status", placeholder: "upcoming / available / closed" },
    { key: "hiringOrganization", label: "Hiring organization" },
    { key: "outsourcingAgency", label: "Outsourcing agency" },
    { key: "postName", label: "Post name" },
    { key: "vacancies", label: "Vacancies" },
    { key: "location", label: "Location" },
    { key: "qualification", label: "Qualification", multiline: true },
    { key: "experience", label: "Experience", multiline: true },
    { key: "ageCriteria", label: "Age criteria" },
    { key: "salary", label: "Salary / remuneration" },
    { key: "employmentType", label: "Employment type", placeholder: "Contract / outsourced" },
    { key: "contractDuration", label: "Contract duration" },
    { key: "applicationMethod", label: "Application method" },
    { key: "applicationFee", label: "Application fee" },
    { key: "applicationStart", label: "Application start (YYYY-MM-DD)" },
    { key: "applicationEnd", label: "Last date (YYYY-MM-DD)" },
    { key: "selectionProcess", label: "Selection process", multiline: true },
    { key: "overview", label: "Overview", multiline: true },
  ],
  important_information: [
    { key: "contentStatus", label: "Status", placeholder: "extended / revised / available" },
    { key: "whoIsAffected", label: "Who is affected", multiline: true },
    { key: "explanation", label: "Explanation", multiline: true },
    { key: "effectiveDate", label: "Effective date (YYYY-MM-DD)" },
    { key: "deadline", label: "Deadline (YYYY-MM-DD)" },
    { key: "eligibility", label: "Eligibility / applicability", multiline: true },
    { key: "overview", label: "Summary", multiline: true },
  ],
  notice: [
    {
      key: "noticeType",
      label: "Notice type",
      placeholder: "corrigendum / date_extension / …",
    },
    { key: "contentStatus", label: "Status", placeholder: "revised / available" },
    { key: "publicationDate", label: "Publication date (YYYY-MM-DD)" },
    { key: "referenceNumber", label: "Reference / notice number" },
    { key: "overview", label: "Summary", multiline: true },
    { key: "fullContent", label: "Full notice content", multiline: true },
    { key: "effectiveDate", label: "Effective date (YYYY-MM-DD)" },
    { key: "deadline", label: "Deadline (YYYY-MM-DD)" },
  ],
};

/** Empty string map for all keys used by a page type */
export function emptyManualFields(pageType: AppPageType): Record<string, string> {
  const out: Record<string, string> = {};
  for (const f of MANUAL_ENTRY_FIELDS[pageType]) {
    out[f.key] = "";
  }
  return out;
}

export function buildFieldsFromManualForm(
  pageType: AppPageType,
  values: Record<string, string>,
  extras: {
    faqsJson?: string;
    advancedJson?: string;
    officialUrl?: string;
  } = {}
): Record<string, unknown> {
  const fields: Record<string, unknown> = {};
  for (const def of MANUAL_ENTRY_FIELDS[pageType]) {
    const raw = (values[def.key] || "").trim();
    if (!raw) continue;
    if (
      ["vacanciesTotal", "ageMin", "ageMax", "feeGeneral"].includes(def.key) &&
      /^-?\d+(\.\d+)?$/.test(raw)
    ) {
      fields[def.key] = Number(raw);
    } else {
      fields[def.key] = raw;
    }
  }

  if (extras.faqsJson?.trim()) {
    try {
      const faqs = JSON.parse(extras.faqsJson);
      if (Array.isArray(faqs)) fields.faqs = faqs;
    } catch {
      /* ignore invalid faqs until submit validation */
    }
  }

  if (extras.advancedJson?.trim()) {
    try {
      const advanced = JSON.parse(extras.advancedJson);
      if (advanced && typeof advanced === "object" && !Array.isArray(advanced)) {
        Object.assign(fields, advanced);
      }
    } catch {
      /* ignore */
    }
  }

  // Convenience: map official URL into a primary link when present
  if (extras.officialUrl?.trim()) {
    const href = extras.officialUrl.trim();
    if (!fields.links && !fields.downloadLink && !fields.resultLink) {
      fields.links = [
        {
          label: "Official source",
          href,
          kind: "portal",
          primary: true,
        },
      ];
    }
  }

  return fields;
}
