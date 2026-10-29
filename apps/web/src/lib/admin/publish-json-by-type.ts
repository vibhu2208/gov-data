/**
 * Page-type–specific JSON examples for admin Fill from JSON / format modal.
 * Omit any key not present in the official notice — empty sections stay hidden.
 */
import { PUBLISH_JSON_FORMAT } from "./publish-json-format";
import type { AppPageType } from "@/lib/content/page-types";
import { ALL_PAGE_TYPES, PAGE_TYPE_LABEL } from "@/lib/content/page-types";

export type PublishJsonExample = {
  title: string;
  department: string;
  advtNo?: string;
  officialUrl: string;
  pageType: AppPageType;
  summary: string;
  fields: Record<string, unknown>;
};

export const PUBLISH_JSON_PAGE_TYPE_OPTIONS: Array<{
  value: AppPageType;
  label: string;
}> = ALL_PAGE_TYPES.map((value) => ({
  value,
  label: PAGE_TYPE_LABEL[value].en,
}));

const SHARED_FAQ_NOTE =
  "Answers must come from the official notice. Do not invent fees, dates, or eligibility.";

export const PUBLISH_JSON_BY_PAGE_TYPE: Record<AppPageType, PublishJsonExample> =
  {
    job: PUBLISH_JSON_FORMAT as unknown as PublishJsonExample,

    syllabus: {
      title: "Demo Exam Syllabus — Tier-I (edit with official title)",
      department: "Issuing board / commission",
      officialUrl: "https://example.gov.in/official-syllabus",
      pageType: "syllabus",
      summary: "Short overview from the official syllabus notice.",
      fields: {
        contentStatus: "released",
        examName: "Exam name as in notice",
        examinationStage: "Tier-I",
        publicationDate: "2026-01-10",
        overview: "Syllabus overview from the official notice.",
        duration: "60 minutes",
        totalMarks: "200",
        markingScheme: "As specified in the official notice",
        negativeMarking: "As specified in the official notice",
        subjects: [
          {
            name: "Subject name",
            marks: "50",
            topics: [
              { title: "Topic 1", details: "Optional detail" },
              { title: "Topic 2" },
            ],
          },
        ],
        examPattern: [
          {
            subject: "Subject name",
            questions: "25",
            marks: "50",
            duration: "—",
          },
        ],
        marksDistribution: {
          title: "Marks distribution",
          columns: ["Subject", "Marks"],
          rows: [{ Subject: "Subject name", Marks: "50" }],
        },
        instructions: [
          "Applicable instruction from the official notice",
        ],
        pdfOnly: false,
        links: [
          {
            label: "Official syllabus PDF",
            href: "https://example.gov.in/syllabus.pdf",
            kind: "pdf",
            primary: true,
          },
        ],
        faqs: [
          {
            q: "Where is the official syllabus?",
            a: "Only on the official PDF or portal linked on this page.",
          },
          {
            q: "Can I rely only on this page?",
            a: SHARED_FAQ_NOTE,
          },
        ],
      },
    },

    result: {
      title: "Demo Exam Result — Tier-I (edit with official title)",
      department: "Issuing board / commission",
      officialUrl: "https://example.gov.in/official-result",
      pageType: "result",
      summary: "Result announcement summary from the official notice.",
      fields: {
        resultStatus: "declared",
        examName: "Exam name as in notice",
        examinationStage: "Tier-I",
        declarationDate: "2026-02-01",
        publicationDate: "2026-02-01",
        overview: "Result overview from the official notice.",
        resultLink: {
          label: "Official result",
          href: "https://example.gov.in/result",
          kind: "portal",
          primary: true,
        },
        scorecardLink: {
          label: "Scorecard / candidate login",
          href: "https://example.gov.in/scorecard",
          kind: "scorecard",
        },
        cutoffSummary: "Cut-off summary only if officially released",
        cutoffTable: {
          title: "Category-wise cut-off",
          columns: ["Category", "Cut-off"],
          rows: [{ Category: "UR", "Cut-off": "—" }],
        },
        cutoffDocument: {
          label: "Cut-off PDF",
          href: "https://example.gov.in/cutoff.pdf",
          kind: "cutoff",
        },
        meritList: {
          label: "Merit list / shortlisted candidates",
          href: "https://example.gov.in/merit.pdf",
          kind: "merit_list",
        },
        nextStage: {
          title: "Document verification",
          details: "Only if officially announced",
          date: "Not Announced",
        },
        faqs: [
          {
            q: "Is the result declared?",
            a: "Only when resultStatus is declared and the official source confirms it.",
          },
          {
            q: "Where do I download the scorecard?",
            a: "Use the official scorecard / candidate login link when released.",
          },
        ],
      },
    },

    admit_card: {
      title: "Demo Exam Admit Card (edit with official title)",
      department: "Issuing board / commission",
      officialUrl: "https://example.gov.in/official-admit-card",
      pageType: "admit_card",
      summary: "Admit card release summary from the official notice.",
      fields: {
        releaseStatus: "released",
        examName: "Exam name as in notice",
        examinationStage: "Tier-I",
        examDate: "2026-03-15",
        examTime: "As printed on admit card",
        examShift: "Shift-1",
        releaseDate: "2026-03-01",
        isCityIntimationSlip: false,
        downloadLink: {
          label: "Download admit card",
          href: "https://example.gov.in/admit-card",
          kind: "login",
          primary: true,
        },
        downloadProcedure: [
          "Open the official portal",
          "Enter registration number and date of birth as in the notice",
          "Download and print the admit card",
        ],
        requiredCredentials: [
          "Registration / application number",
          "Date of birth",
        ],
        centreInfo: "Centre details as on the admit card",
        examDayInstructions: [
          "Carry printed admit card and photo ID",
        ],
        faqs: [
          {
            q: "How do I download the admit card?",
            a: "Use the official download link after releaseStatus is released.",
          },
          {
            q: "Is a city slip the same as an admit card?",
            a: "No. Set isCityIntimationSlip true only for city intimation notices.",
          },
        ],
      },
    },

    answer_key: {
      title: "Demo Exam Answer Key — Provisional (edit with official title)",
      department: "Issuing board / commission",
      officialUrl: "https://example.gov.in/official-answer-key",
      pageType: "answer_key",
      summary: "Answer key release summary from the official notice.",
      fields: {
        keyType: "provisional",
        contentStatus: "provisional",
        examName: "Exam name as in notice",
        examinationStage: "Tier-I",
        paper: "Paper-I",
        shift: "Shift-1",
        releaseDate: "2026-03-20",
        answerKeyLink: {
          label: "Official answer key PDF",
          href: "https://example.gov.in/answer-key.pdf",
          kind: "pdf",
          primary: true,
        },
        responseSheetLink: {
          label: "Response sheet",
          href: "https://example.gov.in/response",
          kind: "response_sheet",
        },
        finalAnswerKey: {
          label: "Final answer key (when released)",
          href: "https://example.gov.in/final-answer-key.pdf",
          kind: "pdf",
        },
        objectionWindow: {
          startDate: "2026-03-20",
          endDate: "2026-03-25",
          fee: "As per official notice",
          paymentConditions: "As per official notice",
          instructions: [
            "Submit objections only on the official portal",
          ],
        },
        papers: [
          {
            paper: "Paper-I",
            shift: "Shift-1",
            keyType: "provisional",
            releaseDate: "2026-03-20",
            href: "https://example.gov.in/ak-p1-s1.pdf",
          },
        ],
        faqs: [
          {
            q: "Is this provisional or final?",
            a: "See keyType. Keep earlier provisional records when a final key is issued.",
          },
          {
            q: "What is the objection deadline?",
            a: "Show objectionWindow.endDate only when the official notice states it.",
          },
        ],
      },
    },

    admissions: {
      title: "Demo University UG Admissions (edit with official title)",
      department: "Institution / university / authority",
      officialUrl: "https://example.gov.in/official-admissions",
      pageType: "admissions",
      summary: "Admission overview from the official prospectus or notice.",
      fields: {
        contentStatus: "upcoming",
        institution: "Institution name",
        academicSession: "2026-27",
        publicationDate: "2026-04-01",
        applicationStart: "2026-04-10",
        applicationEnd: "2026-05-10",
        applicationFee: "As per official notice",
        eligibility: "Eligibility from the official prospectus",
        selectionProcess: "Merit / entrance process as officially stated",
        courses: [
          {
            name: "Course name",
            programme: "Undergraduate",
            seats: "As notified",
            eligibility: "As notified",
            fee: "As notified",
          },
        ],
        seatsTable: {
          title: "Seat / reservation summary",
          columns: ["Course", "Total seats"],
          rows: [{ Course: "Course name", "Total seats": "—" }],
        },
        counsellingRounds: [
          {
            name: "Round 1",
            startDate: "2026-06-01",
            endDate: "2026-06-05",
            details: "As per official schedule",
          },
        ],
        requiredDocuments: [
          { text: "Mark sheets" },
          { text: "Photo identity proof" },
        ],
        applicationLink: {
          label: "Official application portal",
          href: "https://example.gov.in/apply",
          kind: "portal",
          primary: true,
        },
        prospectus: {
          label: "Prospectus / information bulletin",
          href: "https://example.gov.in/prospectus.pdf",
          kind: "prospectus",
        },
        faqs: [
          {
            q: "How do I apply?",
            a: "Only through the official application portal linked on this page.",
          },
          {
            q: "Is selection the same for every course?",
            a: "No. Check course-wise and round-wise details in the prospectus.",
          },
        ],
      },
    },

    certificate: {
      title: "Demo Income Certificate Notice (edit with official title)",
      department: "Issuing authority",
      officialUrl: "https://example.gov.in/official-certificate",
      pageType: "certificate",
      summary: "Certificate notice overview from the official circular.",
      fields: {
        contentStatus: "available",
        certificateType: "Income certificate",
        purpose: "Purpose as stated in the official notice",
        applicability: "Applicability as stated by the issuing authority",
        eligibility: "Eligible candidates as officially documented",
        applicationDeadline: "2026-12-31",
        applicationFee: "As per official notice",
        requiredDocuments: [
          { text: "Proof of identity" },
          { text: "Proof of residence" },
        ],
        procedure: [
          "Visit the official portal",
          "Fill the application matching your documents",
          "Submit and track status on the official portal",
        ],
        validityRules: "Validity rules as stated by the issuing authority",
        portalLink: {
          label: "Official portal / download",
          href: "https://example.gov.in/certificate",
          kind: "portal",
          primary: true,
        },
        faqs: [
          {
            q: "Which documents are required?",
            a: "Only those listed for this certificate type by the issuing authority.",
          },
          {
            q: "Is this valid in every state?",
            a: "No. Do not assume universal validity across authorities or states.",
          },
        ],
      },
    },

    outsourcing: {
      title: "Demo Outsourcing — Post Name (edit with official title)",
      department: "Hiring organization",
      officialUrl: "https://example.gov.in/official-outsourcing",
      pageType: "outsourcing",
      summary: "Outsourcing job overview from the official notice.",
      fields: {
        contentStatus: "upcoming",
        hiringOrganization: "Hiring organization name",
        outsourcingAgency: "Agency / manpower provider (if identified)",
        postName: "Post name",
        vacancies: "As notified",
        location: "Job location",
        qualification: "As notified",
        experience: "As notified",
        ageCriteria: "As notified",
        salary: "As notified",
        employmentType: "Contract / outsourced",
        contractDuration: "As notified",
        applicationMethod: "Online / offline as notified",
        applicationFee: "As notified",
        applicationStart: "2026-05-01",
        applicationEnd: "2026-05-20",
        selectionProcess: "As notified",
        applicationLink: {
          label: "Official application link",
          href: "https://example.gov.in/apply",
          kind: "portal",
          primary: true,
        },
        faqs: [
          {
            q: "Who is hiring?",
            a: "See hiringOrganization. The outsourcing agency is listed separately when identified.",
          },
          {
            q: "Is this a permanent government post?",
            a: "Do not assume permanence unless the official notice states it.",
          },
        ],
      },
    },

    important_information: {
      title: "Demo — Important clarification / extension (edit with official title)",
      department: "Issuing authority",
      officialUrl: "https://example.gov.in/official-circular",
      pageType: "important_information",
      summary: "Actionable summary from the official circular.",
      fields: {
        contentStatus: "extended",
        whoIsAffected: "Who the announcement applies to",
        explanation: "Clear explanation of the announcement",
        whatToDo: [
          { text: "Read the official circular" },
          { text: "Complete any required action before the deadline" },
        ],
        effectiveDate: "2026-04-15",
        deadline: "2026-04-30",
        eligibility: "Applicability if relevant",
        circular: {
          label: "Official circular PDF",
          href: "https://example.gov.in/circular.pdf",
          kind: "pdf",
          primary: true,
        },
        portalLink: {
          label: "Official portal",
          href: "https://example.gov.in/portal",
          kind: "portal",
        },
        faqs: [
          {
            q: "Who is affected?",
            a: "See whoIsAffected and confirm on the official circular.",
          },
          {
            q: "What should I do?",
            a: "Follow whatToDo steps and the linked official circular.",
          },
        ],
      },
    },

    notice: {
      title: "Demo Corrigendum — Schedule revision (edit with official title)",
      department: "Issuing authority",
      advtNo: "REF/2026/01",
      officialUrl: "https://example.gov.in/official-notice",
      pageType: "notice",
      summary: "Notice summary from the official announcement.",
      fields: {
        noticeType: "corrigendum",
        contentStatus: "revised",
        publicationDate: "2026-04-12",
        referenceNumber: "REF/2026/01",
        overview: "Short summary of the notice",
        keyPoints: [
          "Key point from the official notice",
          "Another key point",
        ],
        fullContent: "Full notice text or structured points from the official PDF",
        effectiveDate: "2026-04-12",
        deadline: "Not Announced",
        document: {
          label: "Official notice PDF",
          href: "https://example.gov.in/notice.pdf",
          kind: "pdf",
          primary: true,
        },
        faqs: [
          {
            q: "What type of notice is this?",
            a: "See noticeType (corrigendum, postponement, extension, cancellation, etc.).",
          },
          {
            q: "Does a revision overwrite the earlier notice?",
            a: "No. Keep original publication date and reference; publish revised notices separately.",
          },
        ],
      },
    },
  };

export function getPublishJsonExample(pageType: string): PublishJsonExample {
  if (pageType in PUBLISH_JSON_BY_PAGE_TYPE) {
    return PUBLISH_JSON_BY_PAGE_TYPE[pageType as AppPageType];
  }
  return PUBLISH_JSON_BY_PAGE_TYPE.job;
}

export function getPublishJsonExampleString(pageType: string): string {
  return JSON.stringify(getPublishJsonExample(pageType), null, 2);
}

export const PUBLISH_JSON_TYPE_NOTES: Record<AppPageType, string[]> = {
  job: [
    "Recruitment / vacancy pages use the full job template (dates, vacancies, fees, selection, FAQs).",
  ],
  syllabus: [
    "Use subjects[] and topics for structured syllabus; set pdfOnly true when only a PDF exists.",
    "Include faqs[] for common candidate questions.",
  ],
  result: [
    "Set resultStatus to declared only when the source confirms declaration — never invent marks.",
    "Provide separate resultLink, cutoff, and meritList when available.",
  ],
  admit_card: [
    "Show downloadLink only when releaseStatus is released.",
    "Set isCityIntimationSlip true for city slips (not full admit cards).",
  ],
  answer_key: [
    "keyType: provisional | final | revised — keep papers[] for multiple shifts/revisions.",
    "objectionWindow only when the official notice opens challenges.",
  ],
  admissions: [
    "Support multiple courses[] and counsellingRounds[]; selectionProcess may differ by course.",
  ],
  certificate: [
    "certificateType and procedure are authority-specific — do not hardcode the same rules everywhere.",
  ],
  outsourcing: [
    "List hiringOrganization and outsourcingAgency separately; do not assume a permanent post.",
  ],
  important_information: [
    "Prioritise whoIsAffected, explanation, and whatToDo[] — actionable candidate guidance.",
  ],
  notice: [
    "noticeType: corrigendum | examination_postponement | date_extension | schedule_revision | recruitment_cancellation | administrative_circular | general_examination_notice | other",
    "Preserve publicationDate and referenceNumber; do not silently overwrite prior notices.",
  ],
};
