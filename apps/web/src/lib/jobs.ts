import { PageType, Prisma } from "@prisma/client";
import {
  contentPathForType,
  isAppPageType,
  type AppPageType,
} from "@/lib/content/page-types";
import { expandQualificationTerms } from "@/lib/qualifications";
import { prisma } from "./prisma";

export type JobFields = Record<string, unknown>;

export type PublicJob = {
  id: string;
  slug: string;
  title: string;
  department: string | null;
  advtNo: string | null;
  status: string;
  pageType: PageType;
  officialUrl: string | null;
  verifiedAt: Date | null;
  fields: JobFields;
  summary: string | null;
  parentJobId: string | null;
  updatedAt: Date;
  createdAt: Date;
};

const PUBLIC_STATUSES = ["published", "closed"] as const;

export function fieldStr(fields: JobFields, ...keys: string[]): string | null {
  for (const k of keys) {
    const v = fields[k];
    if (v !== null && v !== undefined && String(v).trim() !== "") return String(v);
  }
  return null;
}

export function fieldNum(fields: JobFields, ...keys: string[]): number | null {
  for (const k of keys) {
    const v = fields[k];
    if (v === null || v === undefined || v === "") continue;
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

export function contentPath(pageType: PageType | string, slug: string): string {
  if (isAppPageType(pageType)) {
    return contentPathForType(pageType as AppPageType, slug);
  }
  return `/jobs/${slug}`;
}

export function inferPageTypeFromTitle(title: string): PageType {
  const t = title.toLowerCase();
  if (/\badmit\b|\bhall\s*ticket\b/.test(t)) return "admit_card";
  if (/\bresult\b|\bcut[\s-]?off\b|\bmerit\s*list\b/.test(t)) return "result";
  if (/\banswer\s*key\b|\bobjection\b/.test(t)) return "answer_key";
  if (/\bsyllabus\b|\bexam\s*pattern\b/.test(t)) return "syllabus";
  if (/\badmission\b|\bcounselling\b|\bcounseling\b/.test(t)) return "admissions";
  if (/\bcertificate\b|\bcaste\b|\bincome\b|\bdomicile\b|\bews\b/.test(t)) {
    return "certificate";
  }
  if (/\boutsourc\b|\bmanpower\b|\bcontract\s+basis\b/.test(t)) {
    return "outsourcing";
  }
  if (
    /\bimportant\s+information\b|\bclarification\b|\bextension\s+of\s+date\b/.test(
      t
    )
  ) {
    return "important_information";
  }
  if (
    /\bcorrigendum\b|\bcircular\b|\bofficial\s+notice\b|\bpublic\s+notice\b/.test(
      t
    ) &&
    !/\brecruitment\b|\bvacanc\b|\bapply\b/.test(t)
  ) {
    return "notice";
  }
  return "job";
}

export function slugifyHub(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export type ListFilters = {
  pageType?: PageType;
  /** Restrict to multiple page types (e.g. search type filter). */
  pageTypes?: PageType[];
  q?: string;
  /** Match any of these terms across title, department, summary, or advt no. */
  anyTerms?: string[];
  department?: string;
  state?: string;
  qualification?: string;
  take?: number;
  skip?: number;
};

export function buildWhere(filters: ListFilters = {}): Prisma.JobWhereInput {
  const and: Prisma.JobWhereInput[] = [
    { status: { in: [...PUBLIC_STATUSES] } },
  ];

  if (filters.pageType) and.push({ pageType: filters.pageType });
  if (filters.pageTypes?.length) {
    and.push({ pageType: { in: filters.pageTypes } });
  }

  if (filters.department) {
    and.push({
      department: { equals: filters.department, mode: "insensitive" },
    });
  }

  if (filters.q) {
    const q = filters.q.trim();
    and.push(termMatch(q));
  }

  if (filters.anyTerms?.length) {
    const terms = filters.anyTerms.map((term) => term.trim()).filter(Boolean);
    if (terms.length) {
      and.push({ OR: terms.map((term) => termMatch(term)) });
    }
  }

  if (filters.state) {
    const state = filters.state.trim();
    and.push({
      OR: [
        { title: { contains: state, mode: "insensitive" } },
        { summary: { contains: state, mode: "insensitive" } },
        { department: { contains: state, mode: "insensitive" } },
      ],
    });
  }

  if (filters.qualification) {
    const terms = expandQualificationTerms(filters.qualification);
    and.push({
      OR: terms.flatMap((term) => [
        { title: { contains: term, mode: "insensitive" } },
        { summary: { contains: term, mode: "insensitive" } },
        { fields: { path: ["qualification"], string_contains: term } },
        ...(term !== term.toLowerCase()
          ? [
              {
                fields: {
                  path: ["qualification"],
                  string_contains: term.toLowerCase(),
                },
              },
            ]
          : []),
      ]),
    });
  }

  return { AND: and };
}

function termMatch(term: string): Prisma.JobWhereInput {
  return {
    OR: [
      { title: { contains: term, mode: "insensitive" } },
      { department: { contains: term, mode: "insensitive" } },
      { summary: { contains: term, mode: "insensitive" } },
      { advtNo: { contains: term, mode: "insensitive" } },
    ],
  };
}

export async function listPublicJobs(filters: ListFilters = {}) {
  return prisma.job.findMany({
    where: buildWhere(filters),
    orderBy: [{ verifiedAt: "desc" }, { updatedAt: "desc" }],
    take: filters.take ?? 40,
    skip: filters.skip ?? 0,
  });
}

export async function countPublicJobs(filters: ListFilters = {}) {
  return prisma.job.count({ where: buildWhere(filters) });
}

export async function countPublicJobsByType(): Promise<
  Partial<Record<PageType, number>>
> {
  const rows = await prisma.job.groupBy({
    by: ["pageType"],
    where: { status: { in: [...PUBLIC_STATUSES] } },
    _count: { _all: true },
  });
  return Object.fromEntries(
    rows.map((row) => [row.pageType, row._count._all])
  ) as Partial<Record<PageType, number>>;
}

export async function getPublicJobBySlug(slug: string) {
  return prisma.job.findFirst({
    where: {
      slug,
      status: { in: [...PUBLIC_STATUSES] },
    },
    include: {
      parentJob: true,
      children: {
        where: { status: { in: [...PUBLIC_STATUSES] } },
        orderBy: [{ verifiedAt: "desc" }, { updatedAt: "desc" }],
      },
      linkedRecruitments: {
        include: {
          recruitment: true,
        },
      },
      linkedUpdates: {
        include: {
          update: true,
        },
      },
    },
  });
}

export async function listDepartments(): Promise<string[]> {
  const rows = await prisma.job.findMany({
    where: {
      status: { in: [...PUBLIC_STATUSES] },
      department: { not: null },
    },
    select: { department: true },
    distinct: ["department"],
    orderBy: { department: "asc" },
    take: 200,
  });
  return rows
    .map((r) => r.department)
    .filter((d): d is string => Boolean(d && d.trim()));
}

export async function listDepartmentSummaries(limit = 12): Promise<
  Array<{ name: string; count: number }>
> {
  const rows = await prisma.job.groupBy({
    by: ["department"],
    where: {
      status: { in: [...PUBLIC_STATUSES] },
      department: { not: null },
    },
    _count: { _all: true },
    orderBy: { _count: { department: "desc" } },
    take: limit + 8,
  });

  return rows
    .filter((row) => Boolean(row.department && row.department.trim()))
    .slice(0, limit)
    .map((row) => ({
      name: row.department as string,
      count: row._count._all,
    }));
}

export function getFaqs(fields: JobFields): Array<{ q: string; a: string }> {
  const raw = fields.faqs;
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const o = item as Record<string, unknown>;
      const q = String(o.q || o.question || "").trim();
      const a = String(o.a || o.answer || "").trim();
      if (!q || !a) return null;
      return { q, a };
    })
    .filter((x): x is { q: string; a: string } => Boolean(x));
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  try {
    const d = typeof value === "string" ? new Date(value) : value;
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return String(value);
  }
}
