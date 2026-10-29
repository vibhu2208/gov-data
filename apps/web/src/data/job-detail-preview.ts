/**
 * Development-only placeholder recruitment data.
 * Kept separate from production / database records.
 * Used by /jobs/preview/demo — never imported into publish pipelines.
 */
import type { JobFields } from "@/lib/jobs";
import type { JobDetailView } from "@/lib/job-detail";
import { normalizeJobDetail } from "@/lib/job-detail";

export const JOB_DETAIL_PREVIEW_SLUG = "demo-preview-recruitment";

export const jobDetailPreviewFields: JobFields = {
  notificationDate: "2026-09-15",
  startDate: "2026-10-01",
  lastDate: "2026-10-31",
  feeLastDate: "2026-10-31",
  correctionStart: "2026-11-05",
  correctionEnd: "2026-11-08",
  examDate: "Not Announced",
  ageCutoffDate: "2026-08-01",
  vacanciesTotal: 1250,
  vacanciesUR: 520,
  vacanciesOBC: 310,
  vacanciesSC: 180,
  vacanciesST: 90,
  vacanciesEWS: 150,
  vacancyTables: [
    {
      title: "Post-wise vacancies",
      columns: ["Post", "UR", "OBC", "SC", "ST", "EWS", "Total"],
      rows: [
        { Post: "Junior Assistant", UR: 200, OBC: 120, SC: 70, ST: 35, EWS: 50, Total: 475 },
        { Post: "Field Officer", UR: 320, OBC: 190, SC: 110, ST: 55, EWS: 100, Total: 775 },
      ],
    },
  ],
  qualification: "Bachelor's degree from a recognised university",
  educationalQualification:
    "Bachelor's degree in any discipline from a university recognised by the Government of India.",
  minMarks: "As specified in the official notification for each post",
  ageMin: 18,
  ageMax: 27,
  ageRelaxation:
    "Category-wise age relaxation as per Government of India rules (OBC, SC, ST, EWS, PwBD, Ex-Servicemen) where applicable.",
  additionalRequirements:
    "Candidates must be Indian citizens. Post-specific experience, if any, is stated in the official notification.",
  eligibility:
    "Applicants must satisfy educational, age and nationality conditions given in the official advertisement.",
  feeGeneral: 100,
  feeOther: 0,
  fees: [
    { category: "General / UR / OBC / EWS", amount: 100 },
    { category: "SC / ST / PwBD / Women", amount: 0, note: "Exempt as per notice" },
  ],
  feePaymentMethods: "Online payment through the official application portal only.",
  feeExemptions: "Fee exemption for eligible categories is as notified in the official advertisement.",
  feeRefund: "Application fee is generally non-refundable unless stated otherwise in the notice.",
  salary: "Pay Level-4 (₹25,500 – ₹81,100) as per 7th CPC",
  payLevel: "Level-4",
  allowances: "Dearness Allowance and other allowances as admissible under rules.",
  salaryDetails: "Exact pay fixation depends on the post and applicable service rules.",
  applyMode: "Online",
  selectionSteps: [
    "Computer Based Examination",
    "Document verification",
    "Medical examination (if applicable)",
  ],
  examPattern: [
    { subject: "General Intelligence", questions: "25", marks: "50", duration: "—" },
    { subject: "General Awareness", questions: "25", marks: "50", duration: "—" },
    { subject: "Quantitative Aptitude", questions: "25", marks: "50", duration: "—" },
    { subject: "English Language", questions: "25", marks: "50", duration: "2 hours (combined)" },
  ],
  negativeMarking: "0.50 marks for each wrong answer (as per sample notice structure)",
  examStructure: "Objective-type computer-based test covering the subjects listed below.",
  syllabus: "Detailed syllabus is available in the official notification PDF.",
  howToApplySteps: [
    "Visit the official recruitment website linked on this page.",
    "Complete One-Time Registration if required.",
    "Fill the online application carefully with details matching your documents.",
    "Upload photograph, signature and other documents in the prescribed format.",
    "Pay the applicable fee and submit the form before the last date.",
    "Save or print the confirmation page for future reference.",
  ],
  documents: [
    { label: "Recent passport-size photograph", mandatory: true },
    { label: "Signature scan", mandatory: true },
    { label: "Educational certificates", mandatory: true },
    { label: "Category certificate (if applicable)", mandatory: false, note: "Required for reserved category claims" },
    { label: "Photo identity proof", mandatory: true },
  ],
  links: [
    {
      label: "Official notification PDF",
      href: "https://ssc.gov.in/",
      kind: "notification",
    },
    {
      label: "Apply on official website",
      href: "https://ssc.gov.in/",
      kind: "apply",
      primary: true,
    },
    {
      label: "Official recruitment website",
      href: "https://ssc.gov.in/",
      kind: "website",
    },
  ],
  timeline: [
    {
      date: "2026-09-15",
      title: "Notification released",
      detail: "Official recruitment advertisement published.",
    },
    {
      date: "2026-10-01",
      title: "Applications open",
      detail: "Online application window starts.",
    },
    {
      date: "2026-10-31",
      title: "Last date to apply",
      detail: "Submit the application and fee before the deadline.",
    },
  ],
  faqs: [
    {
      q: "Where should I apply?",
      a: "Only on the official website linked under Important Links. MyGovResult does not host applications.",
    },
    {
      q: "Is the examination date final?",
      a: "In this preview record the exam date is marked Not Announced. Always confirm on the official notice.",
    },
    {
      q: "Who is exempt from the application fee?",
      a: "Follow the category-wise fee table and exemptions stated in the official notification.",
    },
  ],
  notificationPdf: "https://ssc.gov.in/",
  recruitmentWebsite: "https://ssc.gov.in/",
};

export function getJobDetailPreview(lang: "en" | "hi" = "en"): JobDetailView {
  return normalizeJobDetail({
    title:
      "Sample Central Recruitment 2026 — Junior Assistant & Field Officer (Preview)",
    department: "Sample Public Service Commission (Demo)",
    advtNo: "DEMO/01/2026",
    status: "published",
    officialUrl: "https://ssc.gov.in/",
    verifiedAt: new Date("2026-10-10T10:00:00+05:30"),
    summary:
      "This page uses realistic placeholder data for UI development only. It is not a live recruitment and must not be treated as an official notice.",
    fields: jobDetailPreviewFields,
    changelog: [
      {
        at: "2026-10-05T09:00:00+05:30",
        reason: "corrigendum_note",
        note: "Preview timeline entry representing a verified official update.",
      },
    ],
    childPages: [
      {
        slug: "demo-preview-admit-card",
        title: "Sample Admit Card (Preview)",
        pageType: "admit_card",
      },
      {
        slug: "demo-preview-result",
        title: "Sample Result (Preview)",
        pageType: "result",
      },
    ],
    lang,
  });
}
