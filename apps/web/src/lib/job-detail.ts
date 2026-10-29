import type { PageType } from "@prisma/client";
import {
  contentPath,
  fieldNum,
  fieldStr,
  formatDate,
  getFaqs,
  type JobFields,
} from "@/lib/jobs";
import type { Lang } from "@/lib/i18n";

export type ApplicationStatusKey =
  | "open"
  | "closed"
  | "upcoming"
  | "not_announced"
  | "ended";

export type FactItem = { key: string; label: string; value: string };

export type DateRow = {
  label: string;
  value: string | null;
  raw?: string | null;
  approaching?: boolean;
};

export type VacancyTable = {
  title?: string;
  columns: string[];
  rows: Array<Record<string, string | number | null>>;
};

export type FeeRow = {
  category: string;
  amount: string;
  note?: string | null;
};

export type ExamPatternRow = {
  subject: string;
  questions?: string | null;
  marks?: string | null;
  duration?: string | null;
  notes?: string | null;
};

export type DocumentItem = {
  label: string;
  mandatory?: boolean;
  note?: string | null;
};

export type OfficialLink = {
  label: string;
  href: string;
  primary?: boolean;
  kind?:
    | "notification"
    | "apply"
    | "website"
    | "corrigendum"
    | "syllabus"
    | "admit_card"
    | "answer_key"
    | "result"
    | "other";
};

export type TimelineEvent = {
  date: string | null;
  title: string;
  detail?: string | null;
};

export type RelatedItem = {
  slug: string;
  title: string;
  pageType: PageType;
  href: string;
};

export type JobDetailView = {
  title: string;
  department: string | null;
  advtNo: string | null;
  notificationDate: string | null;
  status: string;
  applicationStatus: ApplicationStatusKey;
  verifiedAt: Date | null;
  summary: string | null;
  officialUrl: string | null;
  overview: FactItem[];
  importantDates: DateRow[];
  vacancyTables: VacancyTable[];
  eligibility: {
    education: string | null;
    minMarks: string | null;
    ageLimit: string | null;
    ageCutoff: string | null;
    ageRelaxation: string | null;
    additional: string | null;
    body: string | null;
  };
  fees: {
    rows: FeeRow[];
    paymentMethods: string | null;
    exemptions: string | null;
    refund: string | null;
  };
  salary: {
    summary: string | null;
    payLevel: string | null;
    allowances: string | null;
    details: string | null;
  };
  selectionSteps: string[];
  examPattern: {
    rows: ExamPatternRow[];
    negativeMarking: string | null;
    structure: string | null;
    syllabus: string | null;
  };
  howToApply: string[];
  documents: DocumentItem[];
  links: OfficialLink[];
  timeline: TimelineEvent[];
  faqs: Array<{ q: string; a: string }>;
  related: RelatedItem[];
  sourceNotification: string | null;
  sourceWebsite: string | null;
};

type NormalizeInput = {
  title: string;
  department: string | null;
  advtNo: string | null;
  status: string;
  officialUrl: string | null;
  verifiedAt: Date | null;
  summary: string | null;
  fields: JobFields;
  changelog?: unknown;
  parentJob?: { slug: string; title: string; pageType: PageType } | null;
  childPages?: Array<{ slug: string; title: string; pageType: PageType }>;
  lang?: Lang;
};

const LABELS = {
  en: {
    vacancies: "Total vacancies",
    qualification: "Qualification",
    ageLimit: "Age limit",
    startDate: "Application start",
    lastDate: "Last date to apply",
    fee: "Application fee",
    salary: "Salary / pay scale",
    applyMode: "Application mode",
    applicationStart: "Application start date",
    applicationEnd: "Last date to apply",
    feeLastDate: "Fee payment last date",
    correctionStart: "Correction window start",
    correctionEnd: "Correction window end",
    examDate: "Examination date",
    admitCardDate: "Admit card date",
    resultDate: "Result date",
    notificationDate: "Notification date",
    ageCutoff: "Age cut-off date",
    ur: "UR",
    obc: "OBC",
    sc: "SC",
    st: "ST",
    ews: "EWS",
    total: "Total",
    category: "Category",
    post: "Post",
    general: "General / UR",
    other: "Other categories",
    applyOfficial: "Apply on official website",
    notificationPdf: "Official notification PDF",
    recruitmentWebsite: "Official recruitment website",
    corrigendum: "Corrigendum / revised notification",
    syllabusLink: "Syllabus",
    admitCardLink: "Admit card",
    answerKeyLink: "Answer key",
    resultLink: "Result",
  },
  hi: {
    vacancies: "कुल रिक्तियाँ",
    qualification: "योग्यता",
    ageLimit: "आयु सीमा",
    startDate: "आवेदन प्रारंभ",
    lastDate: "आवेदन की अंतिम तिथि",
    fee: "आवेदन शुल्क",
    salary: "वेतन / पे स्केल",
    applyMode: "आवेदन माध्यम",
    applicationStart: "आवेदन प्रारंभ तिथि",
    applicationEnd: "आवेदन की अंतिम तिथि",
    feeLastDate: "शुल्क भुगतान की अंतिम तिथि",
    correctionStart: "सुधार विंडो प्रारंभ",
    correctionEnd: "सुधार विंडो समाप्ति",
    examDate: "परीक्षा तिथि",
    admitCardDate: "एडमिट कार्ड तिथि",
    resultDate: "परिणाम तिथि",
    notificationDate: "अधिसूचना तिथि",
    ageCutoff: "आयु कट-ऑफ तिथि",
    ur: "अनारक्षित",
    obc: "ओबीसी",
    sc: "एससी",
    st: "एसटी",
    ews: "ईडब्ल्यूएस",
    total: "कुल",
    category: "श्रेणी",
    post: "पद",
    general: "सामान्य / अनारक्षित",
    other: "अन्य श्रेणियाँ",
    applyOfficial: "आधिकारिक वेबसाइट पर आवेदन करें",
    notificationPdf: "आधिकारिक अधिसूचना PDF",
    recruitmentWebsite: "आधिकारिक भर्ती वेबसाइट",
    corrigendum: "शुद्धिपत्र / संशोधित अधिसूचना",
    syllabusLink: "पाठ्यक्रम",
    admitCardLink: "एडमिट कार्ड",
    answerKeyLink: "उत्तर कुंजी",
    resultLink: "परिणाम",
  },
} as const;

type DetailLabels = (typeof LABELS)[Lang];

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === "string") return item.trim();
      if (item && typeof item === "object") {
        const o = item as Record<string, unknown>;
        return String(o.step || o.text || o.title || o.label || "").trim();
      }
      return "";
    })
    .filter(Boolean);
}

function splitSteps(text: string | null): string[] {
  if (!text) return [];
  const lines = text
    .split(/\r?\n|(?<=\.)\s+(?=\d+[\).])/g)
    .map((l) => l.replace(/^\d+[\).\-\s]+/, "").trim())
    .filter(Boolean);
  return lines.length > 1 ? lines : [text.trim()];
}

function formatFee(value: string | number | null | undefined): string | null {
  if (value === null || value === undefined || value === "") return null;
  const s = String(value).trim();
  if (!s) return null;
  if (/^\d+(\.\d+)?$/.test(s)) return `₹${s}`;
  return s;
}

function parseDateOnly(value: string | null | undefined): Date | null {
  if (!value) return null;
  const s = String(value).trim();
  if (!/^\d{4}-\d{2}-\d{2}/.test(s) && Number.isNaN(Date.parse(s))) return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

function isApproaching(raw: string | null | undefined, withinDays = 7): boolean {
  const d = parseDateOnly(raw);
  if (!d) return false;
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
  return diff >= 0 && diff <= withinDays;
}

export function deriveApplicationStatus(input: {
  status: string;
  startDate?: string | null;
  lastDate?: string | null;
}): ApplicationStatusKey {
  if (input.status === "closed") return "closed";
  const start = parseDateOnly(input.startDate);
  const end = parseDateOnly(input.lastDate);
  const now = new Date();
  if (!start && !end) return "not_announced";
  if (start && now < start) return "upcoming";
  if (end) {
    const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59, 59);
    if (now > endDay) return "ended";
  }
  if (start || end) return "open";
  return "not_announced";
}

function displayDate(
  value: string | null | undefined,
  showNotAnnounced = false
): string | null {
  if (!value) return showNotAnnounced ? "Not Announced" : null;
  return formatDate(value);
}

function buildOverview(
  fields: JobFields,
  labels: DetailLabels,
  ageText: string | null
): FactItem[] {
  const items: Array<FactItem | null> = [
    (() => {
      const v = fieldNum(fields, "vacanciesTotal", "vacancies");
      return v != null
        ? { key: "vacancies", label: labels.vacancies, value: String(v) }
        : null;
    })(),
    (() => {
      const v = fieldStr(fields, "qualification");
      return v ? { key: "qualification", label: labels.qualification, value: v } : null;
    })(),
    ageText
      ? { key: "age", label: labels.ageLimit, value: ageText }
      : null,
    (() => {
      const v = fieldStr(fields, "startDate", "applicationStart");
      return v
        ? { key: "startDate", label: labels.startDate, value: formatDate(v) }
        : null;
    })(),
    (() => {
      const v = fieldStr(fields, "lastDate", "applicationEnd");
      return v
        ? { key: "lastDate", label: labels.lastDate, value: formatDate(v) }
        : null;
    })(),
    (() => {
      const v = formatFee(fieldStr(fields, "feeGeneral", "applicationFee", "fee"));
      return v ? { key: "fee", label: labels.fee, value: v } : null;
    })(),
    (() => {
      const v = fieldStr(fields, "salary", "payScale", "salaryRange");
      return v ? { key: "salary", label: labels.salary, value: v } : null;
    })(),
    (() => {
      const v = fieldStr(fields, "applyMode", "applicationMode");
      return v ? { key: "applyMode", label: labels.applyMode, value: v } : null;
    })(),
  ];
  return items.filter((x): x is FactItem => Boolean(x));
}

function buildImportantDates(
  fields: JobFields,
  labels: DetailLabels
): DateRow[] {
  const defs: Array<{ keys: string[]; label: string }> = [
    { keys: ["notificationDate", "publishedDate"], label: labels.notificationDate },
    { keys: ["startDate", "applicationStart"], label: labels.applicationStart },
    { keys: ["lastDate", "applicationEnd"], label: labels.applicationEnd },
    { keys: ["feeLastDate", "feeEndDate"], label: labels.feeLastDate },
    { keys: ["correctionStart"], label: labels.correctionStart },
    { keys: ["correctionEnd"], label: labels.correctionEnd },
    { keys: ["examDate"], label: labels.examDate },
    { keys: ["admitCardDate"], label: labels.admitCardDate },
    { keys: ["resultDate"], label: labels.resultDate },
    { keys: ["ageCutoffDate"], label: labels.ageCutoff },
  ];

  const fromArray = fields.importantDates;
  if (Array.isArray(fromArray) && fromArray.length) {
    const fromCustom: DateRow[] = [];
    for (const item of fromArray) {
      const o = asRecord(item);
      if (!o) continue;
      const label = String(o.label || o.name || "").trim();
      const raw =
        o.date != null
          ? String(o.date)
          : o.value != null
            ? String(o.value)
            : null;
      if (!label) continue;
      const notAnnounced = o.notAnnounced === true || raw === "Not Announced";
      if (!raw && !notAnnounced) continue;
      fromCustom.push({
        label,
        value:
          notAnnounced && !raw
            ? "Not Announced"
            : displayDate(raw, notAnnounced),
        raw: notAnnounced ? null : raw,
        approaching: !notAnnounced && isApproaching(raw),
      });
    }
    return fromCustom;
  }

  const rows: DateRow[] = [];
  for (const def of defs) {
    const raw = fieldStr(fields, ...def.keys);
    if (!raw) continue;
    if (raw === "Not Announced") {
      rows.push({ label: def.label, value: "Not Announced", raw: null });
      continue;
    }
    rows.push({
      label: def.label,
      value: displayDate(raw),
      raw,
      approaching: isApproaching(raw),
    });
  }
  return rows;
}

function buildVacancyTables(
  fields: JobFields,
  labels: DetailLabels
): VacancyTable[] {
  const tables: VacancyTable[] = [];
  const custom = fields.vacancyTables ?? fields.vacanciesByPost ?? fields.vacancyDetails;
  if (Array.isArray(custom) && custom.length) {
    for (const item of custom) {
      const o = asRecord(item);
      if (!o) continue;
      const columns = Array.isArray(o.columns)
        ? o.columns.map((c) => String(c))
        : [];
      const rows = Array.isArray(o.rows)
        ? o.rows
            .map((r) => asRecord(r))
            .filter((r): r is Record<string, unknown> => Boolean(r))
            .map((r) => {
              const out: Record<string, string | number | null> = {};
              for (const [k, v] of Object.entries(r)) {
                if (v === null || v === undefined) out[k] = null;
                else if (typeof v === "number") out[k] = v;
                else out[k] = String(v);
              }
              return out;
            })
        : [];
      if (columns.length && rows.length) {
        tables.push({
          title: o.title ? String(o.title) : undefined,
          columns,
          rows,
        });
      }
    }
  }

  const ur = fieldNum(fields, "vacanciesUR");
  const obc = fieldNum(fields, "vacanciesOBC");
  const sc = fieldNum(fields, "vacanciesSC");
  const st = fieldNum(fields, "vacanciesST");
  const ews = fieldNum(fields, "vacanciesEWS");
  const total = fieldNum(fields, "vacanciesTotal", "vacancies");
  const hasCats = [ur, obc, sc, st, ews].some((n) => n != null);
  const vacCol = "Vacancies";

  if (hasCats) {
    const catRows: Array<[string, number]> = [];
    if (ur != null) catRows.push([labels.ur, ur]);
    if (obc != null) catRows.push([labels.obc, obc]);
    if (sc != null) catRows.push([labels.sc, sc]);
    if (st != null) catRows.push([labels.st, st]);
    if (ews != null) catRows.push([labels.ews, ews]);
    if (total != null) catRows.push([labels.total, total]);
    tables.push({
      title: "Category-wise vacancies",
      columns: [labels.category, vacCol],
      rows: catRows.map(([category, count]) => ({
        [labels.category]: category,
        [vacCol]: count,
      })),
    });
  } else if (total != null && tables.length === 0) {
    tables.push({
      columns: [labels.post, labels.total],
      rows: [{ [labels.post]: "All posts", [labels.total]: total }],
    });
  }

  return tables;
}

function buildFees(fields: JobFields, labels: DetailLabels) {
  const rows: FeeRow[] = [];
  const custom = fields.fees;
  if (Array.isArray(custom) && custom.length) {
    for (const item of custom) {
      const o = asRecord(item);
      if (!o) continue;
      const category = String(o.category || o.label || "").trim();
      const amount = formatFee(
        o.amount != null ? String(o.amount) : o.fee != null ? String(o.fee) : null
      );
      if (!category || !amount) continue;
      rows.push({
        category,
        amount,
        note: o.note != null ? String(o.note) : null,
      });
    }
  } else {
    const general = formatFee(fieldStr(fields, "feeGeneral", "applicationFee", "fee"));
    const other = formatFee(fieldStr(fields, "feeOther", "feeSC", "feeST", "feeOBC"));
    if (general) rows.push({ category: labels.general, amount: general });
    if (other) rows.push({ category: labels.other, amount: other });
  }

  return {
    rows,
    paymentMethods: fieldStr(fields, "feePaymentMethods", "paymentMethods"),
    exemptions: fieldStr(fields, "feeExemptions", "exemptions"),
    refund: fieldStr(fields, "feeRefund", "refundPolicy"),
  };
}

function buildSelectionSteps(fields: JobFields): string[] {
  const fromArray = asStringArray(fields.selectionSteps ?? fields.selectionProcessSteps);
  if (fromArray.length) return fromArray;
  const text = fieldStr(fields, "selection", "selectionProcess");
  return splitSteps(text);
}

function buildExamPattern(fields: JobFields) {
  const rows: ExamPatternRow[] = [];
  const raw = fields.examPattern ?? fields.examSubjects;
  if (Array.isArray(raw)) {
    for (const item of raw) {
      const o = asRecord(item);
      if (!o) continue;
      const subject = String(o.subject || o.name || o.paper || "").trim();
      if (!subject) continue;
      rows.push({
        subject,
        questions: o.questions != null ? String(o.questions) : null,
        marks: o.marks != null ? String(o.marks) : null,
        duration: o.duration != null ? String(o.duration) : null,
        notes: o.notes != null ? String(o.notes) : null,
      });
    }
  }
  return {
    rows,
    negativeMarking: fieldStr(fields, "negativeMarking"),
    structure: fieldStr(fields, "examStructure", "examDetails"),
    syllabus: fieldStr(fields, "syllabus", "syllabusText"),
  };
}

function buildDocuments(fields: JobFields): DocumentItem[] {
  const raw = fields.documents ?? fields.documentsRequired;
  if (!Array.isArray(raw)) {
    const text = fieldStr(fields, "documentsText", "requiredDocuments");
    if (!text) return [];
    return splitSteps(text).map((label) => ({ label, mandatory: true }));
  }
  const docs: DocumentItem[] = [];
  for (const item of raw) {
    if (typeof item === "string") {
      const label = item.trim();
      if (label) docs.push({ label, mandatory: true });
      continue;
    }
    const o = asRecord(item);
    if (!o) continue;
    const label = String(o.label || o.name || o.document || "").trim();
    if (!label) continue;
    docs.push({
      label,
      mandatory: o.mandatory !== false && o.optional !== true,
      note: o.note != null ? String(o.note) : null,
    });
  }
  return docs;
}

function buildLinks(
  fields: JobFields,
  officialUrl: string | null,
  labels: DetailLabels
): OfficialLink[] {
  const links: OfficialLink[] = [];
  const push = (link: OfficialLink | null) => {
    if (!link?.href) return;
    if (links.some((l) => l.href === link.href && l.label === link.label)) return;
    links.push(link);
  };

  const custom = fields.links ?? fields.importantLinks;
  if (Array.isArray(custom)) {
    for (const item of custom) {
      const o = asRecord(item);
      if (!o) continue;
      const href = String(o.href || o.url || "").trim();
      const label = String(o.label || o.title || "").trim();
      if (!href || !label) continue;
      push({
        label,
        href,
        primary: o.primary === true || o.kind === "apply",
        kind: (o.kind as OfficialLink["kind"]) || "other",
      });
    }
  } else {
    const map: Array<[string[], string, OfficialLink["kind"], boolean?]> = [
      [["notificationPdf", "notificationUrl"], labels.notificationPdf, "notification"],
      [["applyUrl", "applicationUrl", "applyLink"], labels.applyOfficial, "apply", true],
      [["recruitmentWebsite", "websiteUrl"], labels.recruitmentWebsite, "website"],
      [["corrigendumUrl"], labels.corrigendum, "corrigendum"],
      [["syllabusUrl"], labels.syllabusLink, "syllabus"],
      [["admitCardUrl"], labels.admitCardLink, "admit_card"],
      [["answerKeyUrl"], labels.answerKeyLink, "answer_key"],
      [["resultUrl"], labels.resultLink, "result"],
    ];
    for (const [keys, label, kind, primary] of map) {
      const href = fieldStr(fields, ...keys);
      if (href) push({ label, href, kind, primary: Boolean(primary) });
    }
  }

  if (officialUrl) {
    const hasApply = links.some((l) => l.kind === "apply" || l.primary);
    push({
      label: hasApply ? labels.recruitmentWebsite : labels.applyOfficial,
      href: officialUrl,
      kind: hasApply ? "website" : "apply",
      primary: !hasApply,
    });
  }

  return links;
}

function buildTimeline(
  fields: JobFields,
  changelog: unknown,
  notificationDate: string | null
): TimelineEvent[] {
  const events: TimelineEvent[] = [];
  const custom = fields.timeline ?? fields.updates;
  if (Array.isArray(custom) && custom.length) {
    for (const item of custom) {
      const o = asRecord(item);
      if (!o) continue;
      const title = String(o.title || o.event || o.label || "").trim();
      if (!title) continue;
      events.push({
        date: o.date != null ? formatDate(String(o.date)) : null,
        title,
        detail: o.detail != null ? String(o.detail) : o.description != null ? String(o.description) : null,
      });
    }
  }

  if (Array.isArray(changelog)) {
    for (const item of changelog) {
      const o = asRecord(item);
      if (!o) continue;
      const reason = String(o.reason || o.title || "Official update").trim();
      const at = o.at != null ? String(o.at) : null;
      events.push({
        date: at ? formatDate(at) : null,
        title: reason.replace(/_/g, " "),
        detail: o.note != null ? String(o.note) : null,
      });
    }
  }

  if (!events.length && notificationDate) {
    events.push({
      date: formatDate(notificationDate),
      title: "Notification published",
      detail: null,
    });
  }

  return events;
}

function buildRelated(
  parentJob: NormalizeInput["parentJob"],
  childPages: NormalizeInput["childPages"],
  lang: Lang
): RelatedItem[] {
  const langQ = lang === "hi" ? "?lang=hi" : "";
  const items: RelatedItem[] = [];
  if (parentJob) {
    items.push({
      ...parentJob,
      href: `${contentPath(parentJob.pageType, parentJob.slug)}${langQ}`,
    });
  }
  for (const c of childPages || []) {
    items.push({
      ...c,
      href: `${contentPath(c.pageType, c.slug)}${langQ}`,
    });
  }
  return items;
}

export function normalizeJobDetail(input: NormalizeInput): JobDetailView {
  const lang = input.lang ?? "en";
  const labels = LABELS[lang];
  const fields = input.fields || {};

  const ageMin = fieldNum(fields, "ageMin");
  const ageMax = fieldNum(fields, "ageMax");
  const ageText =
    ageMin != null || ageMax != null
      ? `${ageMin ?? "—"} – ${ageMax ?? "—"} years`
      : fieldStr(fields, "ageLimit");

  const startDate = fieldStr(fields, "startDate", "applicationStart");
  const lastDate = fieldStr(fields, "lastDate", "applicationEnd");
  const notificationDate = fieldStr(
    fields,
    "notificationDate",
    "publishedDate"
  );

  const eligibilityBody = fieldStr(fields, "eligibility", "eligibilityText");
  const education = fieldStr(
    fields,
    "educationalQualification",
    "qualification"
  );
  const ageCutoffRaw = fieldStr(fields, "ageCutoffDate");

  return {
    title: input.title,
    department: input.department,
    advtNo: input.advtNo || fieldStr(fields, "advtNo") || null,
    notificationDate: notificationDate ? formatDate(notificationDate) : null,
    status: input.status,
    applicationStatus: deriveApplicationStatus({
      status: input.status,
      startDate,
      lastDate,
    }),
    verifiedAt: input.verifiedAt,
    summary: input.summary,
    officialUrl: input.officialUrl,
    overview: buildOverview(fields, labels, ageText),
    importantDates: buildImportantDates(fields, labels),
    vacancyTables: buildVacancyTables(fields, labels),
    eligibility: {
      education,
      minMarks: fieldStr(fields, "minMarks", "minimumMarks", "minimumPercentage"),
      ageLimit: ageText,
      ageCutoff: ageCutoffRaw ? formatDate(ageCutoffRaw) : null,
      ageRelaxation: fieldStr(fields, "ageRelaxation", "categoryAgeRelaxation"),
      additional: fieldStr(fields, "additionalRequirements", "postRequirements"),
      body: eligibilityBody,
    },
    fees: buildFees(fields, labels),
    salary: {
      summary: fieldStr(fields, "salary", "payScale", "salaryRange"),
      payLevel: fieldStr(fields, "payLevel"),
      allowances: fieldStr(fields, "allowances"),
      details: fieldStr(fields, "salaryDetails"),
    },
    selectionSteps: buildSelectionSteps(fields),
    examPattern: buildExamPattern(fields),
    howToApply: (() => {
      const steps = asStringArray(fields.howToApplySteps);
      if (steps.length) return steps;
      return splitSteps(
        fieldStr(fields, "howToApply", "applicationProcess", "instructions")
      );
    })(),
    documents: buildDocuments(fields),
    links: buildLinks(fields, input.officialUrl, labels),
    timeline: buildTimeline(fields, input.changelog, notificationDate),
    faqs: getFaqs(fields),
    related: buildRelated(input.parentJob, input.childPages, lang),
    sourceNotification:
      fieldStr(fields, "notificationPdf", "notificationUrl") || input.officialUrl,
    sourceWebsite:
      fieldStr(fields, "recruitmentWebsite", "websiteUrl") || input.officialUrl,
  };
}

export function sectionVisibility(view: JobDetailView) {
  const el = view.eligibility;
  const hasEligibility = Boolean(
    el.education ||
      el.minMarks ||
      el.ageLimit ||
      el.ageCutoff ||
      el.ageRelaxation ||
      el.additional ||
      el.body
  );
  const hasFees = Boolean(
    view.fees.rows.length ||
      view.fees.paymentMethods ||
      view.fees.exemptions ||
      view.fees.refund
  );
  const hasSalary = Boolean(
    view.salary.summary ||
      view.salary.payLevel ||
      view.salary.allowances ||
      view.salary.details
  );
  const hasExam = Boolean(
    view.examPattern.rows.length ||
      view.examPattern.negativeMarking ||
      view.examPattern.structure ||
      view.examPattern.syllabus
  );

  return {
    overview: view.overview.length > 0,
    importantDates: view.importantDates.length > 0,
    vacancies: view.vacancyTables.length > 0,
    eligibility: hasEligibility,
    fees: hasFees,
    salary: hasSalary,
    selection: view.selectionSteps.length > 0,
    exam: hasExam,
    howToApply: view.howToApply.length > 0,
    documents: view.documents.length > 0,
    links: view.links.length > 0,
    timeline: view.timeline.length > 0,
    faqs: view.faqs.length > 0,
    related: view.related.length > 0,
    source: true,
  };
}
