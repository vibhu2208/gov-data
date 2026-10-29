/**
 * Typed content contracts for category detail pages.
 * Fields are optional when official sources may omit them.
 */

import type { ContentPageType } from "./page-types";

/** Lifecycle / display status when supported by source data. */
export const CONTENT_STATUSES = [
  "released",
  "declared",
  "upcoming",
  "extended",
  "revised",
  "closed",
  "provisional",
  "final",
  "expected",
  "not_announced",
  "available",
  "cancelled",
] as const;

export type ContentStatus = (typeof CONTENT_STATUSES)[number];

export type OfficialDocument = {
  label: string;
  href: string;
  kind?:
    | "pdf"
    | "portal"
    | "notification"
    | "login"
    | "scorecard"
    | "cutoff"
    | "merit_list"
    | "response_sheet"
    | "prospectus"
    | "other";
  primary?: boolean;
};

export type SeoMetadata = {
  title?: string | null;
  description?: string | null;
  canonicalPath?: string | null;
};

/** Common metadata shared by every content category. */
export type ContentMetadata = {
  id: string;
  slug: string;
  title: string;
  category: ContentPageType;
  issuingAuthority: string | null;
  summary: string | null;
  publicationDate: string | null;
  lastUpdatedAt: string | null;
  status: ContentStatus | null;
  officialSourceUrl: string | null;
  officialDocuments: OfficialDocument[];
  content: string | null;
  faqs: Array<{ q: string; a: string }>;
  seo?: SeoMetadata | null;
  referenceNumber?: string | null;
  verifiedAt?: Date | null;
  preview?: boolean;
};

export type DateFact = {
  label: string;
  value: string | null;
  raw?: string | null;
  highlight?: boolean;
};

export type InfoTable = {
  title?: string;
  columns: string[];
  rows: Array<Record<string, string | number | null>>;
};

export type InstructionItem = {
  text: string;
  note?: string | null;
};

export type RelatedPlaceholderItem = {
  title: string;
  href?: string | null;
  note?: string | null;
  pageType?: string | null;
  summary?: string | null;
  date?: string | null;
};

/* ── Syllabus ─────────────────────────────────────────────── */

export type SyllabusTopic = {
  title: string;
  details?: string | null;
};

export type SyllabusSubject = {
  name: string;
  topics?: SyllabusTopic[];
  marks?: string | null;
  notes?: string | null;
};

export type ExamPatternInfo = {
  duration?: string | null;
  totalMarks?: string | null;
  markingScheme?: string | null;
  negativeMarking?: string | null;
  structure?: string | null;
  table?: InfoTable | null;
};

export type SyllabusDetail = ContentMetadata & {
  category: "syllabus";
  examName: string | null;
  examinationStage: string | null;
  overview: string | null;
  subjects: SyllabusSubject[];
  examPattern: ExamPatternInfo | null;
  marksDistribution: InfoTable | null;
  instructions: InstructionItem[];
  pdfOnly: boolean;
};

/* ── Result ───────────────────────────────────────────────── */

export type ResultDetail = ContentMetadata & {
  category: "result";
  examName: string | null;
  examinationStage: string | null;
  resultStatus: "declared" | "expected" | "not_announced" | null;
  declarationDate: string | null;
  resultLink: OfficialDocument | null;
  scorecardOrLogin: OfficialDocument | null;
  cutoff: {
    summary?: string | null;
    table?: InfoTable | null;
    document?: OfficialDocument | null;
  } | null;
  meritList: OfficialDocument | null;
  nextStage: {
    title?: string | null;
    details?: string | null;
    date?: string | null;
  } | null;
  overview: string | null;
};

/* ── Admit Card ───────────────────────────────────────────── */

export type AdmitCardDetail = ContentMetadata & {
  category: "admit_card";
  examName: string | null;
  examinationStage: string | null;
  examDate: string | null;
  examTime: string | null;
  examShift: string | null;
  releaseStatus: "released" | "upcoming" | "not_announced" | null;
  releaseDate: string | null;
  downloadLink: OfficialDocument | null;
  isCityIntimationSlip: boolean;
  downloadProcedure: InstructionItem[];
  requiredCredentials: string[];
  centreInfo: string | null;
  examDayInstructions: InstructionItem[];
  overview: string | null;
};

/* ── Answer Key ───────────────────────────────────────────── */

export type AnswerKeyPaper = {
  paper: string;
  shift?: string | null;
  href?: string | null;
  releaseDate?: string | null;
  keyType?: "provisional" | "final" | "revised" | null;
};

export type AnswerKeyDetail = ContentMetadata & {
  category: "answer_key";
  examName: string | null;
  examinationStage: string | null;
  paper: string | null;
  shift: string | null;
  keyType: "provisional" | "final" | "revised" | null;
  releaseDate: string | null;
  answerKeyLink: OfficialDocument | null;
  responseSheetLink: OfficialDocument | null;
  objectionWindow: {
    startDate?: string | null;
    endDate?: string | null;
    fee?: string | null;
    paymentConditions?: string | null;
    instructions?: InstructionItem[];
  } | null;
  papers: AnswerKeyPaper[];
  finalOrRevisedLink: OfficialDocument | null;
  overview: string | null;
};

/* ── Admissions ───────────────────────────────────────────── */

export type AdmissionCourse = {
  name: string;
  programme?: string | null;
  seats?: string | null;
  eligibility?: string | null;
  fee?: string | null;
  notes?: string | null;
};

export type AdmissionRound = {
  name: string;
  startDate?: string | null;
  endDate?: string | null;
  details?: string | null;
};

export type AdmissionsDetail = ContentMetadata & {
  category: "admissions";
  institution: string | null;
  academicSession: string | null;
  overview: string | null;
  courses: AdmissionCourse[];
  eligibility: string | null;
  seatsTable: InfoTable | null;
  applicationStart: string | null;
  applicationEnd: string | null;
  applicationFee: string | null;
  applicationLink: OfficialDocument | null;
  selectionProcess: string | null;
  counsellingRounds: AdmissionRound[];
  requiredDocuments: InstructionItem[];
  prospectus: OfficialDocument | null;
};

/* ── Certificate ──────────────────────────────────────────── */

export type CertificateDetail = ContentMetadata & {
  category: "certificate";
  certificateType: string | null;
  purpose: string | null;
  applicability: string | null;
  eligibility: string | null;
  requiredDocuments: InstructionItem[];
  procedure: InstructionItem[];
  validityRules: string | null;
  applicationDeadline: string | null;
  applicationFee: string | null;
  portalLink: OfficialDocument | null;
  overview: string | null;
};

/* ── Outsourcing ──────────────────────────────────────────── */

export type OutsourcingDetail = ContentMetadata & {
  category: "outsourcing";
  hiringOrganization: string | null;
  outsourcingAgency: string | null;
  postName: string | null;
  vacancies: string | null;
  location: string | null;
  qualification: string | null;
  experience: string | null;
  ageCriteria: string | null;
  salary: string | null;
  employmentType: string | null;
  contractDuration: string | null;
  applicationMethod: string | null;
  applicationFee: string | null;
  applicationStart: string | null;
  applicationEnd: string | null;
  selectionProcess: string | null;
  applicationLink: OfficialDocument | null;
  overview: string | null;
  importantDates: DateFact[];
};

/* ── Important Information ────────────────────────────────── */

export type ImportantInformationDetail = ContentMetadata & {
  category: "important_information";
  whoIsAffected: string | null;
  explanation: string | null;
  whatToDo: InstructionItem[];
  effectiveDate: string | null;
  deadline: string | null;
  eligibility: string | null;
  overview: string | null;
  circular: OfficialDocument | null;
  portalLink: OfficialDocument | null;
};

/* ── Notices ──────────────────────────────────────────────── */

export const NOTICE_TYPES = [
  "corrigendum",
  "examination_postponement",
  "date_extension",
  "schedule_revision",
  "recruitment_cancellation",
  "administrative_circular",
  "general_examination_notice",
  "other",
] as const;

export type NoticeType = (typeof NOTICE_TYPES)[number];

export type NoticeDetail = ContentMetadata & {
  category: "notice";
  noticeType: NoticeType | null;
  overview: string | null;
  keyPoints: string[];
  fullContent: string | null;
  effectiveDate: string | null;
  deadline: string | null;
  document: OfficialDocument | null;
};

export type CategoryDetail =
  | SyllabusDetail
  | ResultDetail
  | AdmitCardDetail
  | AnswerKeyDetail
  | AdmissionsDetail
  | CertificateDetail
  | OutsourcingDetail
  | ImportantInformationDetail
  | NoticeDetail;

export type ContentShellView = {
  metadata: ContentMetadata;
  categoryLabel: string;
  breadcrumbParent: { label: string; href: string };
  dates: DateFact[];
  primaryAction: OfficialDocument | null;
  relatedItems: RelatedPlaceholderItem[];
  metadataFacts: Array<{ label: string; value: string }>;
};
