import { isContentPageType, type ContentPageType } from "./page-types";
import {
  CONTENT_STATUSES,
  NOTICE_TYPES,
  type ContentMetadata,
  type ContentStatus,
  type NoticeType,
  type OfficialDocument,
} from "./types";
import { isValidHttpUrl, parseDocument, parseDocuments } from "./helpers";

export type ValidationIssue = {
  field: string;
  severity: "error" | "warning";
  message: string;
};

export function validateOfficialDocuments(
  docs: unknown
): { documents: OfficialDocument[]; issues: ValidationIssue[] } {
  const issues: ValidationIssue[] = [];
  const documents = parseDocuments(docs);
  if (Array.isArray(docs)) {
    docs.forEach((item, idx) => {
      if (!item) return;
      const parsed = parseDocument(item);
      if (!parsed) {
        issues.push({
          field: `officialDocuments[${idx}]`,
          severity: "error",
          message: "Document must include a valid http(s) URL.",
        });
      }
    });
  } else if (docs != null && documents.length === 0) {
    issues.push({
      field: "officialDocuments",
      severity: "error",
      message: "Official document URL is invalid.",
    });
  }
  return { documents, issues };
}

export function validateContentMetadataInput(input: {
  id?: unknown;
  slug?: unknown;
  title?: unknown;
  category?: unknown;
  issuingAuthority?: unknown;
  summary?: unknown;
  publicationDate?: unknown;
  lastUpdatedAt?: unknown;
  status?: unknown;
  officialSourceUrl?: unknown;
  officialDocuments?: unknown;
  content?: unknown;
  referenceNumber?: unknown;
}): { ok: boolean; data?: ContentMetadata; issues: ValidationIssue[] } {
  const issues: ValidationIssue[] = [];

  const title = String(input.title || "").trim();
  const slug = String(input.slug || "").trim();
  const id = String(input.id || slug || "").trim() || "unknown";
  const categoryRaw = String(input.category || "").trim();

  if (!title) {
    issues.push({
      field: "title",
      severity: "error",
      message: "Title is required.",
    });
  }
  if (!slug) {
    issues.push({
      field: "slug",
      severity: "error",
      message: "Slug is required.",
    });
  }
  if (!isContentPageType(categoryRaw)) {
    issues.push({
      field: "category",
      severity: "error",
      message: `Unsupported category "${categoryRaw}".`,
    });
  }

  let status: ContentStatus | null = null;
  if (input.status != null && String(input.status).trim() !== "") {
    const s = String(input.status).trim().toLowerCase().replace(/\s+/g, "_");
    if ((CONTENT_STATUSES as readonly string[]).includes(s)) {
      status = s as ContentStatus;
    } else {
      issues.push({
        field: "status",
        severity: "warning",
        message: `Unrecognized status "${input.status}" ignored.`,
      });
    }
  }

  const officialSourceUrl =
    input.officialSourceUrl != null && String(input.officialSourceUrl).trim()
      ? String(input.officialSourceUrl).trim()
      : null;
  if (officialSourceUrl && !isValidHttpUrl(officialSourceUrl)) {
    issues.push({
      field: "officialSourceUrl",
      severity: "error",
      message: "officialSourceUrl must be a valid http(s) URL.",
    });
  }

  const { documents, issues: docIssues } = validateOfficialDocuments(
    input.officialDocuments
  );
  issues.push(...docIssues);

  const hasErrors = issues.some((i) => i.severity === "error");
  if (hasErrors || !isContentPageType(categoryRaw)) {
    return { ok: false, issues };
  }

  const data: ContentMetadata = {
    id,
    slug,
    title,
    category: categoryRaw as ContentPageType,
    issuingAuthority:
      input.issuingAuthority != null
        ? String(input.issuingAuthority).trim() || null
        : null,
    summary:
      input.summary != null ? String(input.summary).trim() || null : null,
    publicationDate:
      input.publicationDate != null
        ? String(input.publicationDate).trim() || null
        : null,
    lastUpdatedAt:
      input.lastUpdatedAt != null
        ? String(input.lastUpdatedAt).trim() || null
        : null,
    status,
    officialSourceUrl,
    officialDocuments: documents,
    content:
      input.content != null ? String(input.content).trim() || null : null,
    faqs: [],
    referenceNumber:
      input.referenceNumber != null
        ? String(input.referenceNumber).trim() || null
        : null,
  };

  return { ok: true, data, issues };
}

export function isValidNoticeType(value: string): value is NoticeType {
  return (NOTICE_TYPES as readonly string[]).includes(value);
}

/** Reject unpublished records from public rendering (caller supplies status). */
export function isPubliclyAccessibleStatus(status: string): boolean {
  return status === "published" || status === "closed";
}
