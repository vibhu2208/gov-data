import { fieldStr, formatDate, type JobFields } from "@/lib/jobs";
import {
  CONTENT_STATUSES,
  NOTICE_TYPES,
  type ContentStatus,
  type DateFact,
  type InfoTable,
  type InstructionItem,
  type NoticeType,
  type OfficialDocument,
} from "./types";

export function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

export function asString(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const s = String(value).trim();
  return s ? s : null;
}

export function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map(asString).filter((x): x is string => Boolean(x));
}

export function parseStatus(value: unknown): ContentStatus | null {
  const s = asString(value)?.toLowerCase().replace(/\s+/g, "_");
  if (!s) return null;
  if ((CONTENT_STATUSES as readonly string[]).includes(s)) {
    return s as ContentStatus;
  }
  const aliases: Record<string, ContentStatus> = {
    release: "released",
    out: "released",
    announced: "declared",
    declare: "declared",
    live: "available",
    active: "available",
    draft: "not_announced",
    pending: "upcoming",
  };
  return aliases[s] ?? null;
}

export function parseNoticeType(value: unknown): NoticeType | null {
  const s = asString(value)?.toLowerCase().replace(/\s+/g, "_");
  if (!s) return null;
  if ((NOTICE_TYPES as readonly string[]).includes(s)) return s as NoticeType;
  const aliases: Record<string, NoticeType> = {
    postponement: "examination_postponement",
    extension: "date_extension",
    revision: "schedule_revision",
    cancellation: "recruitment_cancellation",
    circular: "administrative_circular",
    exam_notice: "general_examination_notice",
  };
  return aliases[s] ?? "other";
}

export function formatContentDate(
  value: string | Date | null | undefined
): string | null {
  if (!value) return null;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (/not\s*announced/i.test(trimmed)) return trimmed;
    const formatted = formatDate(trimmed);
    return formatted === "—" ? trimmed : formatted;
  }
  return formatDate(value);
}

export function parseDocument(
  value: unknown,
  fallbackLabel = "Official document"
): OfficialDocument | null {
  if (!value) return null;
  if (typeof value === "string") {
    const href = value.trim();
    if (!href || !isValidHttpUrl(href)) return null;
    return { label: fallbackLabel, href };
  }
  const o = asRecord(value);
  if (!o) return null;
  const href = asString(o.href) || asString(o.url) || asString(o.link);
  if (!href || !isValidHttpUrl(href)) return null;
  return {
    label: asString(o.label) || asString(o.title) || fallbackLabel,
    href,
    kind: (asString(o.kind) as OfficialDocument["kind"]) || undefined,
    primary: Boolean(o.primary),
  };
}

export function parseDocuments(value: unknown): OfficialDocument[] {
  if (!Array.isArray(value)) {
    const single = parseDocument(value);
    return single ? [single] : [];
  }
  return value
    .map((item) => parseDocument(item))
    .filter((x): x is OfficialDocument => Boolean(x));
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export function parseInstructions(value: unknown): InstructionItem[] {
  if (!value) return [];
  if (typeof value === "string") {
    return value
      .split(/\n+/)
      .map((line) => line.replace(/^[-*•\d.)\s]+/, "").trim())
      .filter(Boolean)
      .map((text) => ({ text }));
  }
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === "string") {
        const text = item.trim();
        return text ? { text } : null;
      }
      const o = asRecord(item);
      if (!o) return null;
      const text = asString(o.text) || asString(o.step) || asString(o.label);
      if (!text) return null;
      return { text, note: asString(o.note) };
    })
    .filter((x): x is InstructionItem => Boolean(x));
}

export function parseInfoTable(value: unknown): InfoTable | null {
  const o = asRecord(value);
  if (!o) return null;
  const columns = asStringArray(o.columns);
  const rowsRaw = Array.isArray(o.rows) ? o.rows : [];
  if (!columns.length || !rowsRaw.length) return null;
  const rows = rowsRaw
    .map((row) => {
      const r = asRecord(row);
      if (!r) return null;
      const out: Record<string, string | number | null> = {};
      for (const col of columns) {
        const v = r[col];
        if (typeof v === "number") out[col] = v;
        else out[col] = asString(v);
      }
      return out;
    })
    .filter((x): x is Record<string, string | number | null> => Boolean(x));
  if (!rows.length) return null;
  return {
    title: asString(o.title) || undefined,
    columns,
    rows,
  };
}

export function pickDateFacts(
  fields: JobFields,
  pairs: Array<{ keys: string[]; label: string }>
): DateFact[] {
  const out: DateFact[] = [];
  for (const pair of pairs) {
    const raw = fieldStr(fields, ...pair.keys);
    if (!raw) continue;
    out.push({
      label: pair.label,
      value: formatContentDate(raw),
      raw,
    });
  }
  return out;
}

export function firstDoc(
  docs: OfficialDocument[],
  ...kinds: Array<NonNullable<OfficialDocument["kind"]>>
): OfficialDocument | null {
  for (const kind of kinds) {
    const found = docs.find((d) => d.kind === kind);
    if (found) return found;
  }
  return docs.find((d) => d.primary) || docs[0] || null;
}
