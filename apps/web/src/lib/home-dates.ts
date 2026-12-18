import { fieldStr, type JobFields, type PublicJob } from "@/lib/jobs";

const MONTHS: Record<string, number> = {
  january: 0,
  jan: 0,
  february: 1,
  feb: 1,
  march: 2,
  mar: 2,
  april: 3,
  apr: 3,
  may: 4,
  june: 5,
  jun: 5,
  july: 6,
  jul: 6,
  august: 7,
  aug: 7,
  september: 8,
  sep: 8,
  sept: 8,
  october: 9,
  oct: 9,
  november: 10,
  nov: 10,
  december: 11,
  dec: 11,
};

export type DatedJob = PublicJob & {
  dateLabel: string;
  sortTime: number;
};

function startOfToday(now = new Date()): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function parseExactDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || /^(not\s+announced|tba|to\s+be\s+announced)$/i.test(trimmed)) {
    return null;
  }
  const iso = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    const date = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
    return Number.isNaN(date.getTime()) ? null : date;
  }
  if (!/\d{4}/.test(trimmed)) return null;
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function monthYearEnd(value: string): Date | null {
  const matches = [
    ...value.matchAll(
      /\b(january|jan|february|feb|march|mar|april|apr|may|june|jun|july|jul|august|aug|september|sept|sep|october|oct|november|nov|december|dec)\b[^\d]{0,12}(\d{4})/gi
    ),
  ];
  if (matches.length === 0) return null;
  let latest: Date | null = null;
  for (const match of matches) {
    const month = MONTHS[match[1].toLowerCase()];
    const year = Number(match[2]);
    if (month == null || !year) continue;
    const end = new Date(year, month + 1, 0);
    if (!latest || end > latest) latest = end;
  }
  return latest;
}

export function applicationEndDate(fields: JobFields): Date | null {
  return parseExactDate(fieldStr(fields, "lastDate", "applicationEnd"));
}

export function examDateInfo(fields: JobFields): {
  label: string;
  end: Date | null;
} | null {
  const raw = fieldStr(fields, "examDate");
  if (!raw || /^(not\s+announced|tba|to\s+be\s+announced)$/i.test(raw.trim())) {
    return null;
  }
  return {
    label: raw,
    end: parseExactDate(raw) || monthYearEnd(raw),
  };
}

export function listClosingSoon(jobs: PublicJob[], take = 6, now = new Date()): DatedJob[] {
  const today = startOfToday(now).getTime();
  return jobs
    .filter((job) => job.pageType === "job" && job.status === "published")
    .map((job) => {
      const fields = (job.fields || {}) as JobFields;
      const end = applicationEndDate(fields);
      const label = fieldStr(fields, "lastDate", "applicationEnd");
      if (!end || !label || end.getTime() < today) return null;
      return { ...job, dateLabel: label, sortTime: end.getTime() };
    })
    .filter((job): job is DatedJob => Boolean(job))
    .sort((a, b) => a.sortTime - b.sortTime)
    .slice(0, take);
}

export function listUpcomingExams(jobs: PublicJob[], take = 6, now = new Date()): DatedJob[] {
  const today = startOfToday(now).getTime();
  return jobs
    .filter((job) => job.pageType === "job" || job.pageType === "admit_card")
    .map((job) => {
      const info = examDateInfo((job.fields || {}) as JobFields);
      if (!info?.end || info.end.getTime() < today) return null;
      return { ...job, dateLabel: info.label, sortTime: info.end.getTime() };
    })
    .filter((job): job is DatedJob => Boolean(job))
    .sort((a, b) => a.sortTime - b.sortTime)
    .slice(0, take);
}
