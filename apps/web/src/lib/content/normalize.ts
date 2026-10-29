import type { PageType } from "@prisma/client";
import { fieldStr, formatDate, getFaqs, type JobFields } from "@/lib/jobs";
import type { Lang } from "@/lib/i18n";
import {
  isContentPageType,
  PAGE_TYPE_LABEL,
  PAGE_TYPE_PATH,
  type ContentPageType,
} from "./page-types";
import {
  asRecord,
  asString,
  asStringArray,
  firstDoc,
  formatContentDate,
  parseDocument,
  parseDocuments,
  parseInfoTable,
  parseInstructions,
  parseNoticeType,
  parseStatus,
  pickDateFacts,
} from "./helpers";
import type {
  AdmitCardDetail,
  AdmissionsDetail,
  AnswerKeyDetail,
  AnswerKeyPaper,
  CategoryDetail,
  CertificateDetail,
  ContentMetadata,
  ContentShellView,
  ImportantInformationDetail,
  NoticeDetail,
  OfficialDocument,
  OutsourcingDetail,
  RelatedPlaceholderItem,
  ResultDetail,
  SyllabusDetail,
  SyllabusSubject,
} from "./types";

export type RelatedNormalizeItem = {
  title: string;
  href: string;
  pageType?: string;
  summary?: string | null;
  date?: string | null;
};

export type NormalizeContentInput = {
  id?: string;
  slug: string;
  title: string;
  pageType: PageType | ContentPageType | string;
  department: string | null;
  advtNo?: string | null;
  status: string;
  officialUrl: string | null;
  verifiedAt: Date | null;
  summary: string | null;
  fields: JobFields;
  updatedAt?: Date | null;
  createdAt?: Date | null;
  preview?: boolean;
  lang?: Lang;
  relatedRecruitments?: RelatedNormalizeItem[];
  relatedUpdates?: RelatedNormalizeItem[];
};

function baseMetadata(
  input: NormalizeContentInput,
  category: ContentPageType
): ContentMetadata {
  const f = input.fields;
  const docs = parseDocuments(
    f.officialDocuments ?? f.documents ?? f.links ?? []
  );
  const fromLinks = parseDocuments(f.links);
  const merged = [...docs];
  for (const d of fromLinks) {
    if (!merged.some((m) => m.href === d.href)) merged.push(d);
  }
  if (input.officialUrl && isHttp(input.officialUrl)) {
    if (!merged.some((m) => m.href === input.officialUrl)) {
      merged.push({
        label: "Official source",
        href: input.officialUrl,
        kind: "portal",
        primary: true,
      });
    }
  }

  const publication =
    fieldStr(f, "publicationDate", "notificationDate", "publishedDate") ||
    (input.createdAt ? input.createdAt.toISOString() : null);

  const lastUpdated =
    fieldStr(f, "lastUpdatedAt", "lastUpdated", "updatedDate") ||
    (input.updatedAt ? input.updatedAt.toISOString() : null) ||
    (input.verifiedAt ? input.verifiedAt.toISOString() : null);

  return {
    id: input.id || input.slug,
    slug: input.slug,
    title: input.title,
    category,
    issuingAuthority:
      fieldStr(f, "issuingAuthority", "authority", "organization") ||
      input.department,
    summary: input.summary,
    publicationDate: formatContentDate(publication),
    lastUpdatedAt: formatContentDate(lastUpdated),
    status:
      parseStatus(f.contentStatus ?? f.displayStatus ?? f.releaseStatus) ||
      mapJobStatus(input.status),
    officialSourceUrl: input.officialUrl,
    officialDocuments: merged,
    content: fieldStr(f, "content", "body", "fullText"),
    faqs: getFaqs(f),
    referenceNumber:
      fieldStr(f, "referenceNumber", "noticeNumber", "circularNo") ||
      input.advtNo ||
      null,
    verifiedAt: input.verifiedAt,
    preview: Boolean(input.preview),
    seo: {
      title: fieldStr(f, "seoTitle") || input.title,
      description: fieldStr(f, "seoDescription") || input.summary,
      canonicalPath: `${PAGE_TYPE_PATH[category]}/${input.slug}`,
    },
  };
}

function mapJobStatus(status: string): ContentMetadata["status"] {
  if (status === "closed") return "closed";
  if (status === "published") return "available";
  return null;
}

function isHttp(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function normalizeSyllabus(input: NormalizeContentInput): SyllabusDetail {
  const meta = baseMetadata(input, "syllabus");
  const f = input.fields;
  const subjectsRaw = Array.isArray(f.subjects) ? f.subjects : [];
  const subjects: SyllabusSubject[] = [];
  for (const item of subjectsRaw) {
    const o = asRecord(item);
    if (!o) continue;
    const name = asString(o.name) || asString(o.subject);
    if (!name) continue;
    const topicsRaw = Array.isArray(o.topics) ? o.topics : [];
    const topics: NonNullable<SyllabusSubject["topics"]> = [];
    for (const t of topicsRaw) {
      if (typeof t === "string") {
        const title = t.trim();
        if (title) topics.push({ title });
        continue;
      }
      const to = asRecord(t);
      if (!to) continue;
      const title = asString(to.title) || asString(to.name);
      if (!title) continue;
      topics.push({
        title,
        details: asString(to.details) || asString(to.description),
      });
    }
    subjects.push({
      name,
      topics,
      marks: asString(o.marks),
      notes: asString(o.notes),
    });
  }

  const pdfOnly =
    Boolean(f.pdfOnly) ||
    (subjects.length === 0 &&
      Boolean(
        parseDocument(f.syllabusPdf ?? f.pdf ?? meta.officialDocuments[0])
      ));

  const patternTable = parseInfoTable(f.examPatternTable ?? f.patternTable);
  const examPatternRows = Array.isArray(f.examPattern) ? f.examPattern : [];
  let table = patternTable;
  if (!table && examPatternRows.length) {
    table = {
      columns: ["Subject", "Questions", "Marks", "Duration"],
      rows: examPatternRows
        .map((row) => {
          const o = asRecord(row);
          if (!o) return null;
          return {
            Subject: asString(o.subject) || asString(o.name) || "—",
            Questions: asString(o.questions),
            Marks: asString(o.marks),
            Duration: asString(o.duration),
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x)),
    };
  }

  return {
    ...meta,
    category: "syllabus",
    examName: fieldStr(f, "examName", "examinationName"),
    examinationStage: fieldStr(f, "examinationStage", "examStage", "stage"),
    overview:
      fieldStr(f, "overview", "syllabusOverview") || meta.summary,
    subjects,
    examPattern:
      fieldStr(f, "duration", "totalMarks", "markingScheme", "negativeMarking", "examStructure") ||
      table
        ? {
            duration: fieldStr(f, "duration", "examDuration"),
            totalMarks: fieldStr(f, "totalMarks"),
            markingScheme: fieldStr(f, "markingScheme"),
            negativeMarking: fieldStr(f, "negativeMarking"),
            structure: fieldStr(f, "examStructure", "structure"),
            table: table || null,
          }
        : null,
    marksDistribution: parseInfoTable(f.marksDistribution),
    instructions: parseInstructions(
      f.instructions ?? f.applicableInstructions ?? f.howToApplySteps
    ),
    pdfOnly,
  };
}

function normalizeResult(input: NormalizeContentInput): ResultDetail {
  const meta = baseMetadata(input, "result");
  const f = input.fields;
  const statusHint =
    parseStatus(f.resultStatus ?? f.contentStatus) ||
    (fieldStr(f, "declarationDate", "resultDate") ? "declared" : null);

  let resultStatus: ResultDetail["resultStatus"] = null;
  if (statusHint === "declared" || statusHint === "released" || statusHint === "available") {
    resultStatus = "declared";
  } else if (statusHint === "expected" || statusHint === "upcoming") {
    resultStatus = "expected";
  } else if (statusHint === "not_announced") {
    resultStatus = "not_announced";
  } else if (Boolean(f.resultDeclared) === true) {
    resultStatus = "declared";
  } else if (meta.officialDocuments.length && fieldStr(f, "resultLink", "resultUrl")) {
    resultStatus = "declared";
  }

  const docs = meta.officialDocuments;
  const resultLink =
    parseDocument(f.resultLink ?? f.resultUrl, "Official result") ||
    firstDoc(docs, "portal", "pdf");
  const scorecard =
    parseDocument(f.scorecardLink ?? f.scorecardUrl ?? f.candidateLogin, "Scorecard / candidate login") ||
    firstDoc(docs, "scorecard", "login");
  const cutoffDoc =
    parseDocument(f.cutoffDocument ?? f.cutoffLink, "Cut-off marks document") ||
    firstDoc(docs, "cutoff");
  const merit =
    parseDocument(f.meritList ?? f.meritListLink, "Merit list / shortlisted candidates") ||
    firstDoc(docs, "merit_list");

  const next = asRecord(f.nextStage);
  return {
    ...meta,
    category: "result",
    status: resultStatus === "declared" ? "declared" : meta.status,
    examName: fieldStr(f, "examName", "examinationName"),
    examinationStage: fieldStr(f, "examinationStage", "examStage", "stage"),
    resultStatus,
    declarationDate: formatContentDate(
      fieldStr(f, "declarationDate", "resultDate", "declaredOn")
    ),
    resultLink,
    scorecardOrLogin: scorecard,
    cutoff:
      fieldStr(f, "cutoffSummary", "cutoff") ||
      parseInfoTable(f.cutoffTable) ||
      cutoffDoc
        ? {
            summary: fieldStr(f, "cutoffSummary", "cutoff"),
            table: parseInfoTable(f.cutoffTable),
            document: cutoffDoc,
          }
        : null,
    meritList: merit,
    nextStage: next
      ? {
          title: asString(next.title) || asString(next.name),
          details: asString(next.details) || asString(next.description),
          date: formatContentDate(asString(next.date)),
        }
      : fieldStr(f, "nextStageInfo")
        ? { title: "Next stage", details: fieldStr(f, "nextStageInfo"), date: null }
        : null,
    overview: fieldStr(f, "overview") || meta.summary,
  };
}

function normalizeAdmitCard(input: NormalizeContentInput): AdmitCardDetail {
  const meta = baseMetadata(input, "admit_card");
  const f = input.fields;
  const releaseStatus =
    (parseStatus(f.releaseStatus ?? f.contentStatus) as AdmitCardDetail["releaseStatus"]) ||
    (parseDocument(f.downloadLink ?? f.admitCardLink ?? f.hallTicketLink)
      ? "released"
      : fieldStr(f, "expectedReleaseDate")
        ? "upcoming"
        : "not_announced");

  const download =
    releaseStatus === "released"
      ? parseDocument(
          f.downloadLink ?? f.admitCardLink ?? f.hallTicketLink,
          "Download admit card"
        ) || firstDoc(meta.officialDocuments, "login", "portal", "pdf")
      : null;

  if (download) download.primary = true;

  return {
    ...meta,
    category: "admit_card",
    status: releaseStatus || meta.status,
    examName: fieldStr(f, "examName", "examinationName"),
    examinationStage: fieldStr(f, "examinationStage", "examStage", "stage"),
    examDate: formatContentDate(fieldStr(f, "examDate", "examinationDate")),
    examTime: fieldStr(f, "examTime", "reportingTime"),
    examShift: fieldStr(f, "examShift", "shift"),
    releaseStatus,
    releaseDate: formatContentDate(
      fieldStr(f, "releaseDate", "admitCardDate", "expectedReleaseDate")
    ),
    downloadLink: download,
    isCityIntimationSlip: Boolean(
      f.isCityIntimationSlip || f.cityIntimation || f.citySlip
    ),
    downloadProcedure: parseInstructions(
      f.downloadProcedure ?? f.howToDownload ?? f.howToApplySteps
    ),
    requiredCredentials: asStringArray(f.requiredCredentials ?? f.loginCredentials),
    centreInfo: fieldStr(f, "centreInfo", "examCentre", "citySlipInfo"),
    examDayInstructions: parseInstructions(
      f.examDayInstructions ?? f.instructions
    ),
    overview: fieldStr(f, "overview") || meta.summary,
  };
}

function normalizeAnswerKey(input: NormalizeContentInput): AnswerKeyDetail {
  const meta = baseMetadata(input, "answer_key");
  const f = input.fields;
  const keyTypeRaw = asString(f.keyType ?? f.answerKeyType)?.toLowerCase();
  const keyType =
    keyTypeRaw === "final" || keyTypeRaw === "revised" || keyTypeRaw === "provisional"
      ? keyTypeRaw
      : parseStatus(f.contentStatus) === "final"
        ? "final"
        : parseStatus(f.contentStatus) === "revised"
          ? "revised"
          : parseStatus(f.contentStatus) === "provisional"
            ? "provisional"
            : null;

  const papersRaw = Array.isArray(f.papers) ? f.papers : [];
  const papers: AnswerKeyPaper[] = [];
  for (const item of papersRaw) {
    const o = asRecord(item);
    if (!o) continue;
    const paper = asString(o.paper) || asString(o.name);
    if (!paper) continue;
    const kt = asString(o.keyType)?.toLowerCase();
    papers.push({
      paper,
      shift: asString(o.shift),
      href: asString(o.href) || asString(o.url),
      releaseDate: formatContentDate(asString(o.releaseDate)),
      keyType:
        kt === "final" || kt === "revised" || kt === "provisional" ? kt : null,
    });
  }

  const objection = asRecord(f.objectionWindow ?? f.objection);
  return {
    ...meta,
    category: "answer_key",
    status: keyType || meta.status,
    examName: fieldStr(f, "examName", "examinationName"),
    examinationStage: fieldStr(f, "examinationStage", "examStage", "stage"),
    paper: fieldStr(f, "paper", "paperName"),
    shift: fieldStr(f, "shift", "examShift"),
    keyType,
    releaseDate: formatContentDate(
      fieldStr(f, "releaseDate", "answerKeyDate", "publicationDate")
    ),
    answerKeyLink:
      parseDocument(f.answerKeyLink ?? f.answerKeyPdf, "Official answer key") ||
      firstDoc(meta.officialDocuments, "pdf", "portal"),
    responseSheetLink:
      parseDocument(f.responseSheetLink ?? f.responseSheet, "Response sheet") ||
      firstDoc(meta.officialDocuments, "response_sheet"),
    objectionWindow: objection
      ? {
          startDate: formatContentDate(asString(objection.startDate)),
          endDate: formatContentDate(
            asString(objection.endDate) || asString(objection.deadline)
          ),
          fee: asString(objection.fee) || asString(objection.objectionFee),
          paymentConditions:
            asString(objection.paymentConditions) || asString(objection.payment),
          instructions: parseInstructions(objection.instructions),
        }
      : fieldStr(f, "objectionDeadline")
        ? {
            endDate: formatContentDate(fieldStr(f, "objectionDeadline")),
            fee: fieldStr(f, "objectionFee"),
            instructions: parseInstructions(f.objectionInstructions),
          }
        : null,
    papers,
    finalOrRevisedLink: parseDocument(
      f.finalAnswerKey ?? f.revisedAnswerKey,
      keyType === "revised" ? "Revised answer key" : "Final answer key"
    ),
    overview: fieldStr(f, "overview") || meta.summary,
  };
}

function normalizeAdmissions(input: NormalizeContentInput): AdmissionsDetail {
  const meta = baseMetadata(input, "admissions");
  const f = input.fields;
  const coursesRaw = Array.isArray(f.courses) ? f.courses : [];
  const courses = coursesRaw
    .map((item) => {
      const o = asRecord(item);
      if (!o) return null;
      const name = asString(o.name) || asString(o.course) || asString(o.programme);
      if (!name) return null;
      return {
        name,
        programme: asString(o.programme),
        seats: asString(o.seats),
        eligibility: asString(o.eligibility),
        fee: asString(o.fee),
        notes: asString(o.notes),
      };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const roundsRaw = Array.isArray(f.counsellingRounds ?? f.rounds)
    ? ((f.counsellingRounds ?? f.rounds) as unknown[])
    : [];
  const counsellingRounds = roundsRaw
    .map((item) => {
      const o = asRecord(item);
      if (!o) return null;
      const name = asString(o.name) || asString(o.round);
      if (!name) return null;
      return {
        name,
        startDate: formatContentDate(asString(o.startDate)),
        endDate: formatContentDate(asString(o.endDate)),
        details: asString(o.details),
      };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return {
    ...meta,
    category: "admissions",
    institution:
      fieldStr(f, "institution", "university", "college") || meta.issuingAuthority,
    academicSession: fieldStr(f, "academicSession", "session"),
    overview: fieldStr(f, "overview") || meta.summary,
    courses,
    eligibility: fieldStr(f, "eligibility", "eligibilityText"),
    seatsTable: parseInfoTable(f.seatsTable ?? f.reservationTable),
    applicationStart: formatContentDate(
      fieldStr(f, "applicationStart", "startDate")
    ),
    applicationEnd: formatContentDate(
      fieldStr(f, "applicationEnd", "lastDate")
    ),
    applicationFee: fieldStr(f, "applicationFee", "fee"),
    applicationLink:
      parseDocument(f.applicationLink ?? f.applyLink, "Official application") ||
      firstDoc(meta.officialDocuments, "portal", "login"),
    selectionProcess: fieldStr(f, "selectionProcess", "selection", "meritProcess"),
    counsellingRounds,
    requiredDocuments: parseInstructions(f.requiredDocuments ?? f.documents),
    prospectus:
      parseDocument(f.prospectus ?? f.informationBulletin, "Prospectus / information bulletin") ||
      firstDoc(meta.officialDocuments, "prospectus", "pdf"),
  };
}

function normalizeCertificate(input: NormalizeContentInput): CertificateDetail {
  const meta = baseMetadata(input, "certificate");
  const f = input.fields;
  return {
    ...meta,
    category: "certificate",
    certificateType: fieldStr(f, "certificateType", "type"),
    purpose: fieldStr(f, "purpose", "applicabilityPurpose"),
    applicability: fieldStr(f, "applicability", "applicableTo"),
    eligibility: fieldStr(f, "eligibility", "eligibleCandidates"),
    requiredDocuments: parseInstructions(f.requiredDocuments ?? f.documents),
    procedure: parseInstructions(
      f.procedure ?? f.applicationProcedure ?? f.verificationProcedure
    ),
    validityRules: fieldStr(f, "validityRules", "validity", "rules"),
    applicationDeadline: formatContentDate(
      fieldStr(f, "applicationDeadline", "deadline", "lastDate")
    ),
    applicationFee: fieldStr(f, "applicationFee", "fee"),
    portalLink:
      parseDocument(f.portalLink ?? f.applicationLink, "Official portal") ||
      firstDoc(meta.officialDocuments, "portal", "pdf"),
    overview: fieldStr(f, "overview") || meta.summary,
  };
}

function normalizeOutsourcing(input: NormalizeContentInput): OutsourcingDetail {
  const meta = baseMetadata(input, "outsourcing");
  const f = input.fields;
  return {
    ...meta,
    category: "outsourcing",
    hiringOrganization:
      fieldStr(f, "hiringOrganization", "hiringOrg", "clientOrganization") ||
      meta.issuingAuthority,
    outsourcingAgency: fieldStr(
      f,
      "outsourcingAgency",
      "agency",
      "manpowerProvider"
    ),
    postName: fieldStr(f, "postName", "post", "designation"),
    vacancies: fieldStr(f, "vacancies", "vacancyCount", "vacanciesTotal"),
    location: fieldStr(f, "location", "jobLocation", "placeOfPosting"),
    qualification: fieldStr(f, "qualification", "educationalQualification"),
    experience: fieldStr(f, "experience", "experienceRequired"),
    ageCriteria: fieldStr(f, "ageCriteria", "ageLimit"),
    salary: fieldStr(f, "salary", "remuneration", "pay"),
    employmentType: fieldStr(f, "employmentType", "contractType"),
    contractDuration: fieldStr(f, "contractDuration", "tenure"),
    applicationMethod: fieldStr(f, "applicationMethod", "applyMode"),
    applicationFee: fieldStr(f, "applicationFee", "fee"),
    applicationStart: formatContentDate(
      fieldStr(f, "applicationStart", "startDate")
    ),
    applicationEnd: formatContentDate(
      fieldStr(f, "applicationEnd", "lastDate")
    ),
    selectionProcess: fieldStr(f, "selectionProcess", "selection"),
    applicationLink:
      parseDocument(f.applicationLink ?? f.applyLink, "Official application") ||
      firstDoc(meta.officialDocuments, "portal"),
    overview: fieldStr(f, "overview") || meta.summary,
    importantDates: pickDateFacts(f, [
      { keys: ["applicationStart", "startDate"], label: "Application start" },
      { keys: ["applicationEnd", "lastDate"], label: "Last date to apply" },
      { keys: ["interviewDate"], label: "Interview / selection date" },
    ]),
  };
}

function normalizeImportantInformation(
  input: NormalizeContentInput
): ImportantInformationDetail {
  const meta = baseMetadata(input, "important_information");
  const f = input.fields;
  return {
    ...meta,
    category: "important_information",
    whoIsAffected: fieldStr(f, "whoIsAffected", "affected", "audience"),
    explanation: fieldStr(f, "explanation", "details", "content") || meta.content,
    whatToDo: parseInstructions(f.whatToDo ?? f.actions ?? f.instructions),
    effectiveDate: formatContentDate(fieldStr(f, "effectiveDate")),
    deadline: formatContentDate(fieldStr(f, "deadline", "lastDate")),
    eligibility: fieldStr(f, "eligibility", "applicability"),
    overview: fieldStr(f, "overview") || meta.summary,
    circular:
      parseDocument(f.circular ?? f.circularPdf, "Official circular / PDF") ||
      firstDoc(meta.officialDocuments, "pdf", "notification"),
    portalLink:
      parseDocument(f.portalLink, "Official portal") ||
      firstDoc(meta.officialDocuments, "portal"),
  };
}

function normalizeNotice(input: NormalizeContentInput): NoticeDetail {
  const meta = baseMetadata(input, "notice");
  const f = input.fields;
  return {
    ...meta,
    category: "notice",
    noticeType: parseNoticeType(f.noticeType ?? f.type),
    overview: fieldStr(f, "overview", "summary") || meta.summary,
    keyPoints: asStringArray(f.keyPoints ?? f.points),
    fullContent: fieldStr(f, "fullContent", "content", "body") || meta.content,
    effectiveDate: formatContentDate(fieldStr(f, "effectiveDate")),
    deadline: formatContentDate(fieldStr(f, "deadline", "lastDate")),
    document:
      parseDocument(f.document ?? f.noticePdf, "Official notice PDF") ||
      firstDoc(meta.officialDocuments, "pdf", "notification"),
  };
}

export function normalizeContentDetail(
  input: NormalizeContentInput
): CategoryDetail | null {
  const type = String(input.pageType);
  if (!isContentPageType(type)) return null;
  switch (type) {
    case "syllabus":
      return normalizeSyllabus(input);
    case "result":
      return normalizeResult(input);
    case "admit_card":
      return normalizeAdmitCard(input);
    case "answer_key":
      return normalizeAnswerKey(input);
    case "admissions":
      return normalizeAdmissions(input);
    case "certificate":
      return normalizeCertificate(input);
    case "outsourcing":
      return normalizeOutsourcing(input);
    case "important_information":
      return normalizeImportantInformation(input);
    case "notice":
      return normalizeNotice(input);
    default:
      return null;
  }
}

export function buildShellView(
  detail: CategoryDetail,
  lang: Lang = "en",
  relatedItems?: RelatedPlaceholderItem[]
): ContentShellView {
  const categoryLabel = PAGE_TYPE_LABEL[detail.category][lang];
  const parentHref = `${PAGE_TYPE_PATH[detail.category]}`;
  const dates: ContentShellView["dates"] = [];
  if (detail.publicationDate) {
    dates.push({
      label: lang === "hi" ? "प्रकाशन तिथि" : "Publication date",
      value: detail.publicationDate,
    });
  }
  if (detail.lastUpdatedAt) {
    dates.push({
      label: lang === "hi" ? "अंतिम अद्यतन" : "Last updated",
      value: detail.lastUpdatedAt,
    });
  }

  const primaryAction =
    detail.officialDocuments.find((d) => d.primary) ||
    pickPrimaryFromDetail(detail);

  const metadataFacts: Array<{ label: string; value: string }> = [];
  if (detail.referenceNumber) {
    metadataFacts.push({
      label: lang === "hi" ? "संदर्भ संख्या" : "Reference no.",
      value: detail.referenceNumber,
    });
  }
  if (detail.verifiedAt) {
    metadataFacts.push({
      label: lang === "hi" ? "अंतिम सत्यापन" : "Last verified",
      value: formatDate(detail.verifiedAt),
    });
  }

  const related: RelatedPlaceholderItem[] =
    relatedItems && relatedItems.length
      ? relatedItems
      : [];

  return {
    metadata: detail,
    categoryLabel,
    breadcrumbParent: { label: categoryLabel, href: parentHref },
    dates,
    primaryAction,
    relatedItems: related,
    metadataFacts,
  };
}

function pickPrimaryFromDetail(detail: CategoryDetail): OfficialDocument | null {
  switch (detail.category) {
    case "admit_card":
      return detail.downloadLink;
    case "result":
      return detail.resultLink || detail.scorecardOrLogin;
    case "answer_key":
      return detail.answerKeyLink || detail.finalOrRevisedLink;
    case "admissions":
      return detail.applicationLink || detail.prospectus;
    case "certificate":
      return detail.portalLink;
    case "outsourcing":
      return detail.applicationLink;
    case "important_information":
      return detail.circular || detail.portalLink;
    case "notice":
      return detail.document;
    case "syllabus":
      return (
        detail.officialDocuments.find((d) => d.kind === "pdf") ||
        detail.officialDocuments[0] ||
        null
      );
    default:
      return null;
  }
}
