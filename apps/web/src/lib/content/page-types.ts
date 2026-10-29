/**
 * Central registry for public content page types and URL segments.
 * Kept in sync with Prisma PageType (except job, which uses JobDetail).
 */

export const CONTENT_PAGE_TYPES = [
  "admit_card",
  "result",
  "answer_key",
  "syllabus",
  "notice",
  "admissions",
  "certificate",
  "outsourcing",
  "important_information",
] as const;

export const ALL_PAGE_TYPES = ["job", ...CONTENT_PAGE_TYPES] as const;

export type ContentPageType = (typeof CONTENT_PAGE_TYPES)[number];
export type AppPageType = (typeof ALL_PAGE_TYPES)[number];

export const PAGE_TYPE_PATH: Record<AppPageType, string> = {
  job: "/jobs",
  admit_card: "/admit-card",
  result: "/result",
  answer_key: "/answer-key",
  syllabus: "/syllabus",
  notice: "/notice",
  admissions: "/admissions",
  certificate: "/certificate",
  outsourcing: "/outsourcing-jobs",
  important_information: "/important-information",
};

export const PAGE_TYPE_LABEL: Record<
  AppPageType,
  { en: string; hi: string }
> = {
  job: { en: "Recruitment", hi: "भर्ती" },
  admit_card: { en: "Admit Card", hi: "प्रवेश पत्र" },
  result: { en: "Result", hi: "परिणाम" },
  answer_key: { en: "Answer Key", hi: "उत्तर कुंजी" },
  syllabus: { en: "Syllabus", hi: "पाठ्यक्रम" },
  notice: { en: "Notice", hi: "सूचना" },
  admissions: { en: "Admissions", hi: "प्रवेश" },
  certificate: { en: "Certificate Notice", hi: "प्रमाणपत्र सूचना" },
  outsourcing: { en: "Outsourcing Job", hi: "आउटसोर्सिंग नौकरी" },
  important_information: {
    en: "Important Information",
    hi: "महत्वपूर्ण जानकारी",
  },
};

export function isAppPageType(value: string): value is AppPageType {
  return (ALL_PAGE_TYPES as readonly string[]).includes(value);
}

export function isContentPageType(value: string): value is ContentPageType {
  return (CONTENT_PAGE_TYPES as readonly string[]).includes(value);
}

export function contentPathForType(pageType: AppPageType, slug: string): string {
  return `${PAGE_TYPE_PATH[pageType]}/${slug}`;
}
