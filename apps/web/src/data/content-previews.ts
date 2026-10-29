/**
 * SAMPLE / DEVELOPMENT FIXTURES ONLY.
 * Clearly labelled placeholder data — not live government facts.
 * Used by /{category}/preview/demo routes. Never imported into publish pipelines.
 */
import type { JobFields } from "@/lib/jobs";
import type { ContentPageType } from "@/lib/content/page-types";
import { normalizeContentDetail } from "@/lib/content/normalize";
import type { CategoryDetail } from "@/lib/content/types";
import type { Lang } from "@/lib/i18n";

type Fixture = {
  slug: string;
  title: string;
  pageType: ContentPageType;
  department: string;
  advtNo?: string;
  officialUrl: string;
  summary: string;
  fields: JobFields;
};

const SAMPLE_NOTE =
  "SAMPLE DATA FOR UI PREVIEW ONLY — not an official government notice.";

export const CONTENT_PREVIEW_FIXTURES: Record<ContentPageType, Fixture> = {
  syllabus: {
    slug: "demo-preview-syllabus",
    title: "[SAMPLE] Demo Exam Syllabus — Tier-I",
    pageType: "syllabus",
    department: "Sample Examination Board (Demo)",
    officialUrl: "https://example.gov.in/sample-syllabus",
    summary: `${SAMPLE_NOTE} Structured subject list for template testing.`,
    fields: {
      contentStatus: "released",
      examName: "Demo Combined Graduate Exam",
      examinationStage: "Tier-I",
      publicationDate: "2026-01-10",
      duration: "60 minutes",
      totalMarks: "200",
      markingScheme: "As stated in the sample notice structure",
      negativeMarking: "Sample: 0.50 for each wrong answer",
      subjects: [
        {
          name: "General Intelligence",
          marks: "50",
          topics: [
            { title: "Analogies", details: "Sample topic only" },
            { title: "Classification" },
          ],
        },
        {
          name: "Quantitative Aptitude",
          marks: "50",
          topics: [{ title: "Number systems" }, { title: "Percentages" }],
        },
      ],
      examPattern: [
        {
          subject: "General Intelligence",
          questions: "25",
          marks: "50",
          duration: "—",
        },
        {
          subject: "Quantitative Aptitude",
          questions: "25",
          marks: "50",
          duration: "60 min combined",
        },
      ],
      instructions: [
        "Refer only to the official syllabus PDF for binding content.",
        "This page is a layout preview and must not be treated as advisory.",
      ],
      links: [
        {
          label: "Sample official syllabus PDF",
          href: "https://example.gov.in/sample-syllabus.pdf",
          kind: "pdf",
          primary: true,
        },
      ],
    },
  },
  result: {
    slug: "demo-preview-result",
    title: "[SAMPLE] Demo Exam Result — Tier-I Declared",
    pageType: "result",
    department: "Sample Examination Board (Demo)",
    officialUrl: "https://example.gov.in/sample-result",
    summary: `${SAMPLE_NOTE} Declared-result layout with separate link slots.`,
    fields: {
      resultStatus: "declared",
      examName: "Demo Combined Graduate Exam",
      examinationStage: "Tier-I",
      declarationDate: "2026-02-01",
      publicationDate: "2026-02-01",
      resultLink: {
        label: "Official result (sample URL)",
        href: "https://example.gov.in/sample-result",
        kind: "portal",
        primary: true,
      },
      scorecardLink: {
        label: "Sample scorecard / candidate login",
        href: "https://example.gov.in/sample-scorecard",
        kind: "scorecard",
      },
      cutoffSummary: "Sample cut-off narrative for UI only.",
      cutoffTable: {
        title: "Sample category-wise cut-off",
        columns: ["Category", "Cut-off"],
        rows: [
          { Category: "UR", "Cut-off": "—" },
          { Category: "OBC", "Cut-off": "—" },
        ],
      },
      meritList: {
        label: "Sample merit list PDF",
        href: "https://example.gov.in/sample-merit.pdf",
        kind: "merit_list",
      },
      nextStage: {
        title: "Document verification (sample)",
        details: "Placeholder next-stage text for layout testing.",
        date: "Not Announced",
      },
    },
  },
  admit_card: {
    slug: "demo-preview-admit-card",
    title: "[SAMPLE] Demo Exam Admit Card",
    pageType: "admit_card",
    department: "Sample Examination Board (Demo)",
    officialUrl: "https://example.gov.in/sample-admit-card",
    summary: `${SAMPLE_NOTE} Released admit-card layout with prominent download.`,
    fields: {
      releaseStatus: "released",
      examName: "Demo Combined Graduate Exam",
      examinationStage: "Tier-I",
      examDate: "2026-03-15",
      examTime: "09:00–11:00 (sample)",
      examShift: "Shift-1 (sample)",
      releaseDate: "2026-03-01",
      downloadLink: {
        label: "Download sample admit card",
        href: "https://example.gov.in/sample-admit-card",
        kind: "login",
        primary: true,
      },
      downloadProcedure: [
        "Open the official sample portal linked on this page.",
        "Enter registration number and date of birth as documented in the sample notice.",
        "Download and print the admit card for the exam day.",
      ],
      requiredCredentials: [
        "Registration / application number (as per sample notice)",
        "Date of birth",
      ],
      examDayInstructions: [
        "Carry a printed admit card and photo ID (sample instruction).",
        "Report as per the reporting time printed on the admit card.",
      ],
      centreInfo: "City / centre details appear on the downloaded admit card (sample).",
    },
  },
  answer_key: {
    slug: "demo-preview-answer-key",
    title: "[SAMPLE] Demo Exam Answer Key — Provisional",
    pageType: "answer_key",
    department: "Sample Examination Board (Demo)",
    officialUrl: "https://example.gov.in/sample-answer-key",
    summary: `${SAMPLE_NOTE} Provisional key with objection window fields.`,
    fields: {
      keyType: "provisional",
      contentStatus: "provisional",
      examName: "Demo Combined Graduate Exam",
      examinationStage: "Tier-I",
      paper: "Paper-I",
      shift: "Shift-1",
      releaseDate: "2026-03-20",
      answerKeyLink: {
        label: "Sample provisional answer key PDF",
        href: "https://example.gov.in/sample-answer-key.pdf",
        kind: "pdf",
        primary: true,
      },
      responseSheetLink: {
        label: "Sample response sheet login",
        href: "https://example.gov.in/sample-response",
        kind: "response_sheet",
      },
      objectionWindow: {
        startDate: "2026-03-20",
        endDate: "2026-03-25",
        fee: "₹100 per question (sample)",
        paymentConditions: "Sample payment conditions for layout only.",
        instructions: [
          "Submit objections only through the official sample portal.",
          "Keep payment receipt for records (sample).",
        ],
      },
      papers: [
        {
          paper: "Paper-I",
          shift: "Shift-1",
          keyType: "provisional",
          releaseDate: "2026-03-20",
          href: "https://example.gov.in/sample-ak-p1-s1.pdf",
        },
        {
          paper: "Paper-I",
          shift: "Shift-2",
          keyType: "provisional",
          releaseDate: "2026-03-20",
          href: "https://example.gov.in/sample-ak-p1-s2.pdf",
        },
      ],
    },
  },
  admissions: {
    slug: "demo-preview-admissions",
    title: "[SAMPLE] Demo University UG Admissions 2026-27",
    pageType: "admissions",
    department: "Sample State University (Demo)",
    officialUrl: "https://example.gov.in/sample-admissions",
    summary: `${SAMPLE_NOTE} Multi-course admissions layout.`,
    fields: {
      contentStatus: "upcoming",
      institution: "Sample State University (Demo)",
      academicSession: "2026-27 (sample)",
      publicationDate: "2026-04-01",
      applicationStart: "2026-04-10",
      applicationEnd: "2026-05-10",
      applicationFee: "₹500 (sample — not a real fee)",
      eligibility: "Sample eligibility text for UI preview only.",
      selectionProcess: "Sample merit process description — not a real policy.",
      courses: [
        {
          name: "B.A. (sample)",
          programme: "Undergraduate",
          seats: "—",
          eligibility: "As per sample prospectus",
          fee: "—",
        },
        {
          name: "B.Sc. (sample)",
          programme: "Undergraduate",
          seats: "—",
          eligibility: "As per sample prospectus",
        },
      ],
      seatsTable: {
        title: "Sample seat summary",
        columns: ["Course", "Total seats"],
        rows: [
          { Course: "B.A. (sample)", "Total seats": "—" },
          { Course: "B.Sc. (sample)", "Total seats": "—" },
        ],
      },
      counsellingRounds: [
        {
          name: "Round 1 (sample)",
          startDate: "2026-06-01",
          endDate: "2026-06-05",
          details: "Placeholder counselling round",
        },
      ],
      requiredDocuments: [
        { text: "Mark sheets (sample list item)" },
        { text: "Photo ID (sample list item)" },
      ],
      applicationLink: {
        label: "Sample application portal",
        href: "https://example.gov.in/sample-admissions",
        kind: "portal",
        primary: true,
      },
      prospectus: {
        label: "Sample prospectus PDF",
        href: "https://example.gov.in/sample-prospectus.pdf",
        kind: "prospectus",
      },
    },
  },
  certificate: {
    slug: "demo-preview-certificate",
    title: "[SAMPLE] Demo Income Certificate Application Notice",
    pageType: "certificate",
    department: "Sample District Authority (Demo)",
    officialUrl: "https://example.gov.in/sample-certificate",
    summary: `${SAMPLE_NOTE} Certificate notice layout — rules are placeholders.`,
    fields: {
      contentStatus: "available",
      certificateType: "Income certificate (sample)",
      purpose: "Sample purpose text for layout testing only.",
      applicability: "Applicability is authority-specific; this is placeholder copy.",
      eligibility: "Sample eligibility — not transferable across states.",
      applicationDeadline: "2026-12-31",
      applicationFee: "As per sample notice",
      requiredDocuments: [
        { text: "Proof of identity (sample)" },
        { text: "Proof of residence (sample)" },
      ],
      procedure: [
        "Visit the sample official portal.",
        "Fill the application with details matching your documents.",
        "Submit and track status on the official portal.",
      ],
      validityRules:
        "Validity rules differ by issuing authority — sample text only.",
      portalLink: {
        label: "Sample certificate portal",
        href: "https://example.gov.in/sample-certificate",
        kind: "portal",
        primary: true,
      },
    },
  },
  outsourcing: {
    slug: "demo-preview-outsourcing",
    title: "[SAMPLE] Demo Outsourcing — Data Entry Operator",
    pageType: "outsourcing",
    department: "Sample Hiring Department (Demo)",
    officialUrl: "https://example.gov.in/sample-outsourcing",
    summary: `${SAMPLE_NOTE} Distinguishes hiring org vs agency.`,
    fields: {
      contentStatus: "upcoming",
      hiringOrganization: "Sample Hiring Department (Demo)",
      outsourcingAgency: "Sample Manpower Agency (Demo)",
      postName: "Data Entry Operator (sample)",
      vacancies: "10 (sample count)",
      location: "Demo City",
      qualification: "Graduate (sample)",
      experience: "As per sample notice",
      ageCriteria: "As per sample notice",
      salary: "As per sample contract — not a real pay figure",
      employmentType: "Contract / outsourced (sample)",
      contractDuration: "As specified in sample notice",
      applicationMethod: "Online (sample)",
      applicationFee: "Nil / as per sample notice",
      applicationStart: "2026-05-01",
      applicationEnd: "2026-05-20",
      selectionProcess: "Shortlisting and interview (sample description).",
      applicationLink: {
        label: "Sample application link",
        href: "https://example.gov.in/sample-outsourcing",
        kind: "portal",
        primary: true,
      },
    },
  },
  important_information: {
    slug: "demo-preview-important-information",
    title: "[SAMPLE] Demo — Application Date Extension Clarification",
    pageType: "important_information",
    department: "Sample Examination Board (Demo)",
    officialUrl: "https://example.gov.in/sample-important-info",
    summary: `${SAMPLE_NOTE} Actionable information layout.`,
    fields: {
      contentStatus: "extended",
      whoIsAffected: "Candidates who applied under the sample demo recruitment.",
      explanation:
        "Sample clarification explaining an extension for layout testing only.",
      whatToDo: [
        { text: "Read the official sample circular linked on this page." },
        { text: "Complete any pending action before the sample deadline." },
      ],
      effectiveDate: "2026-04-15",
      deadline: "2026-04-30",
      eligibility: "Only as stated in the sample circular.",
      circular: {
        label: "Sample official circular PDF",
        href: "https://example.gov.in/sample-circular.pdf",
        kind: "pdf",
        primary: true,
      },
      portalLink: {
        label: "Sample official portal",
        href: "https://example.gov.in/sample-important-info",
        kind: "portal",
      },
    },
  },
  notice: {
    slug: "demo-preview-notice",
    title: "[SAMPLE] Demo Corrigendum — Schedule Revision",
    pageType: "notice",
    department: "Sample Examination Board (Demo)",
    advtNo: "DEMO/CORR/2026/01",
    officialUrl: "https://example.gov.in/sample-notice",
    summary: `${SAMPLE_NOTE} General notice / corrigendum layout.`,
    fields: {
      noticeType: "corrigendum",
      contentStatus: "revised",
      publicationDate: "2026-04-12",
      referenceNumber: "DEMO/CORR/2026/01",
      keyPoints: [
        "Sample point: exam schedule revised (placeholder).",
        "Sample point: refer to the official PDF for binding text.",
      ],
      fullContent:
        "Full sample notice body for UI preview. This is not an official corrigendum.",
      effectiveDate: "2026-04-12",
      document: {
        label: "Sample corrigendum PDF",
        href: "https://example.gov.in/sample-corrigendum.pdf",
        kind: "pdf",
        primary: true,
      },
    },
  },
};

const PREVIEW_FAQS: Record<ContentPageType, Array<{ q: string; a: string }>> = {
  syllabus: [
    {
      q: "Where is the official syllabus?",
      a: "Only in the official PDF or portal linked on this page. This preview uses sample data.",
    },
    {
      q: "Are subject lists complete?",
      a: "Use the structured subjects only when the notice publishes them; otherwise rely on the official PDF.",
    },
  ],
  result: [
    {
      q: "Is the result declared?",
      a: "Only when the source confirms it. This page never invents marks or declaration dates.",
    },
    {
      q: "Where do I check my score?",
      a: "Use the official result or scorecard link when the board has released it.",
    },
  ],
  admit_card: [
    {
      q: "How do I download the admit card?",
      a: "Use the official download / candidate login link after the board releases it.",
    },
    {
      q: "Is a city intimation slip the same as an admit card?",
      a: "No. A city slip only indicates the exam city; the admit card has full centre details.",
    },
  ],
  answer_key: [
    {
      q: "Is this provisional or final?",
      a: "Check the key type badge. Objection windows apply only when the official notice says so.",
    },
    {
      q: "How do I raise an objection?",
      a: "Follow the official portal instructions and deadlines listed on this page when available.",
    },
  ],
  admissions: [
    {
      q: "How do I apply?",
      a: "Apply only through the official application link or portal for that institution.",
    },
    {
      q: "Is the selection process the same for every course?",
      a: "No. Selection and counselling can differ by course and round — check the official prospectus.",
    },
  ],
  certificate: [
    {
      q: "Which documents are required?",
      a: "Only the documents listed for this certificate type by the issuing authority.",
    },
    {
      q: "Is this certificate valid in every state?",
      a: "No. Validity and rules depend on the issuing authority and should not be assumed universally.",
    },
  ],
  outsourcing: [
    {
      q: "Who is the employer?",
      a: "The hiring organization and outsourcing agency are listed separately when the notice identifies both.",
    },
    {
      q: "Is this a permanent government post?",
      a: "Outsourced roles are not assumed permanent unless the official notice states otherwise.",
    },
  ],
  important_information: [
    {
      q: "Who is affected by this update?",
      a: "See the “Who is affected” section. Always confirm on the official circular.",
    },
    {
      q: "What should I do next?",
      a: "Follow the action steps on this page and the linked official circular or portal.",
    },
  ],
  notice: [
    {
      q: "Does a corrigendum replace the original notice?",
      a: "A revised notice is recorded separately. Original publication date and reference numbers are preserved.",
    },
    {
      q: "Where is the official PDF?",
      a: "Use the official document link on this page. Do not rely on unofficial copies.",
    },
  ],
};

export function getContentPreview(
  category: ContentPageType,
  lang: Lang = "en"
): CategoryDetail {
  const fixture = CONTENT_PREVIEW_FIXTURES[category];
  const fields = {
    ...fixture.fields,
    faqs:
      Array.isArray(fixture.fields.faqs) && fixture.fields.faqs.length
        ? fixture.fields.faqs
        : PREVIEW_FAQS[category],
  };
  const detail = normalizeContentDetail({
    id: `preview-${fixture.slug}`,
    slug: fixture.slug,
    title: fixture.title,
    pageType: fixture.pageType,
    department: fixture.department,
    advtNo: fixture.advtNo || null,
    status: "published",
    officialUrl: fixture.officialUrl,
    verifiedAt: new Date("2026-04-01T00:00:00.000Z"),
    summary: fixture.summary,
    fields,
    updatedAt: new Date("2026-04-01T00:00:00.000Z"),
    createdAt: new Date("2026-03-01T00:00:00.000Z"),
    preview: true,
    lang,
  });
  if (!detail) {
    throw new Error(`Failed to normalize preview for ${category}`);
  }
  return { ...detail, preview: true };
}

/** Extra fixture: result expected (not declared) — for status rendering tests. */
export function getExpectedResultPreview(lang: Lang = "en"): CategoryDetail {
  const detail = normalizeContentDetail({
    id: "preview-result-expected",
    slug: "demo-preview-result-expected",
    title: "[SAMPLE] Demo Exam Result — Expected (Not Declared)",
    pageType: "result",
    department: "Sample Examination Board (Demo)",
    status: "published",
    officialUrl: "https://example.gov.in/sample-result-expected",
    verifiedAt: new Date("2026-04-01T00:00:00.000Z"),
    summary: `${SAMPLE_NOTE} Expected/unannounced result state — no fake declaration.`,
    fields: {
      resultStatus: "expected",
      examName: "Demo Combined Graduate Exam",
      examinationStage: "Tier-I",
      overview: "Result has not been declared in this sample fixture.",
    },
    preview: true,
    lang,
  });
  if (!detail) throw new Error("Failed to normalize expected result preview");
  return { ...detail, preview: true };
}
