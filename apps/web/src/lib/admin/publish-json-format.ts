/**
 * Canonical JSON shape used to fill a draft and publish to the public website.
 * Omit any key that is not in the official notice — empty sections are hidden.
 */

export const PUBLISH_JSON_FORMAT = {
  title: "SSC CGL 2026 Notification: Dates, Eligibility, Apply",
  department: "Staff Selection Commission (SSC)",
  advtNo: "CGLE/2026/01",
  officialUrl: "https://ssc.gov.in/",
  pageType: "job",
  summary:
    "Combined Graduate Level examination summary. Verify all facts on the official SSC website before applying.",
  fields: {
    // Important dates (YYYY-MM-DD, or "Not Announced" when the notice says so)
    notificationDate: "2026-09-15",
    startDate: "2026-10-01",
    lastDate: "2026-10-31",
    feeLastDate: "2026-10-31",
    correctionStart: "2026-11-05",
    correctionEnd: "2026-11-08",
    examDate: "Not Announced",
    admitCardDate: "Not Announced",
    resultDate: "Not Announced",
    ageCutoffDate: "2026-08-01",

    // Optional custom date rows (overrides the simple date keys when present)
    importantDates: [
      { label: "Notification date", date: "2026-09-15" },
      { label: "Application start", date: "2026-10-01" },
      { label: "Last date to apply", date: "2026-10-31" },
      { label: "Examination date", notAnnounced: true },
    ],

    // Vacancies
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
          {
            Post: "Junior Assistant",
            UR: 200,
            OBC: 120,
            SC: 70,
            ST: 35,
            EWS: 50,
            Total: 475,
          },
          {
            Post: "Field Officer",
            UR: 320,
            OBC: 190,
            SC: 110,
            ST: 55,
            EWS: 100,
            Total: 775,
          },
        ],
      },
    ],

    // Eligibility
    qualification: "Bachelor's degree",
    educationalQualification:
      "Bachelor's degree in any discipline from a recognised university.",
    minMarks: "As specified in the official notification",
    ageMin: 18,
    ageMax: 27,
    ageLimit: "",
    ageRelaxation:
      "Category-wise age relaxation as per Government of India rules where applicable.",
    additionalRequirements:
      "Candidates must be Indian citizens. Post-specific conditions as in the notice.",
    eligibility:
      "Applicants must satisfy educational, age and nationality conditions in the official advertisement.",

    // Application fee
    feeGeneral: 100,
    feeOther: 0,
    fees: [
      { category: "General / UR / OBC / EWS", amount: 100 },
      {
        category: "SC / ST / PwBD / Women",
        amount: 0,
        note: "Exempt as per notice",
      },
    ],
    feePaymentMethods: "Online payment through the official application portal only.",
    feeExemptions: "Fee exemption for eligible categories as notified.",
    feeRefund: "Application fee is generally non-refundable unless stated otherwise.",

    // Salary
    salary: "Pay Level-4 (₹25,500 – ₹81,100) as per 7th CPC",
    payLevel: "Level-4",
    allowances: "Dearness Allowance and other allowances as admissible.",
    salaryDetails: "Exact pay fixation depends on the post and service rules.",
    applyMode: "Online",

    // Selection
    selectionSteps: [
      "Computer Based Examination",
      "Document verification",
      "Medical examination (if applicable)",
    ],

    // Exam pattern & syllabus
    examPattern: [
      {
        subject: "General Intelligence",
        questions: "25",
        marks: "50",
        duration: "—",
      },
      {
        subject: "General Awareness",
        questions: "25",
        marks: "50",
        duration: "—",
      },
      {
        subject: "Quantitative Aptitude",
        questions: "25",
        marks: "50",
        duration: "—",
      },
      {
        subject: "English Language",
        questions: "25",
        marks: "50",
        duration: "2 hours (combined)",
      },
    ],
    negativeMarking: "0.50 marks for each wrong answer (as per notice)",
    examStructure: "Objective-type computer-based test.",
    syllabus: "Detailed syllabus is available in the official notification PDF.",

    // How to apply
    howToApplySteps: [
      "Visit the official recruitment website.",
      "Complete One-Time Registration if required.",
      "Fill the online application with details matching your documents.",
      "Upload photograph, signature and required documents.",
      "Pay the applicable fee and submit before the last date.",
      "Save or print the confirmation page.",
    ],

    // Documents
    documents: [
      { label: "Recent passport-size photograph", mandatory: true },
      { label: "Signature scan", mandatory: true },
      { label: "Educational certificates", mandatory: true },
      {
        label: "Category certificate (if applicable)",
        mandatory: false,
        note: "Required for reserved category claims",
      },
      { label: "Photo identity proof", mandatory: true },
    ],

    // Important links (primary apply gets button emphasis)
    notificationPdf: "https://ssc.gov.in/",
    applyUrl: "https://ssc.gov.in/",
    recruitmentWebsite: "https://ssc.gov.in/",
    corrigendumUrl: "",
    syllabusUrl: "",
    admitCardUrl: "",
    answerKeyUrl: "",
    resultUrl: "",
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

    // Timeline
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
        detail: "Submit application and fee before the deadline.",
      },
    ],

    // FAQs
    faqs: [
      {
        q: "Where should I apply?",
        a: "Only on the official website linked under Important Links.",
      },
      {
        q: "Is the exam date final?",
        a: "Use the date from the official notice. This page shows Not Announced until released.",
      },
    ],
  },
} as const;

export const PUBLISH_JSON_FORMAT_STRING = JSON.stringify(
  PUBLISH_JSON_FORMAT,
  null,
  2
);

export const PUBLISH_JSON_FORMAT_NOTES = [
  "pageType: job | admit_card | result | answer_key | syllabus | notice | admissions | certificate | outsourcing | important_information",
  "Dates: use YYYY-MM-DD, or \"Not Announced\" when the notice says so",
  "Omit keys you do not have — empty sections stay hidden on the website",
  "officialUrl is required to publish",
  "Only put facts from the official notification / verified updates",
  "fields.faqs: [{ q, a }] — shown as Frequently asked questions on every page type",
];
