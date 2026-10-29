"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { JsonFormatModal } from "@/components/admin/JsonFormatModal";
import { parseJobImportJson } from "@/lib/admin/job-form";
import {
  buildFieldsFromManualForm,
  emptyManualFields,
  MANUAL_ENTRY_FIELDS,
} from "@/lib/admin/manual-entry-fields";
import {
  getPublishJsonExampleString,
  PUBLISH_JSON_PAGE_TYPE_OPTIONS,
} from "@/lib/admin/publish-json-by-type";
import type { AppPageType } from "@/lib/content/page-types";
import { isAppPageType, PAGE_TYPE_LABEL } from "@/lib/content/page-types";

const DEFAULT_FAQS = `[
  { "q": "Where is the official source?", "a": "Use only the official URL linked on this page." },
  { "q": "Are these facts verified?", "a": "Enter only facts from the official notice." }
]`;

export default function NewManualEntryPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [formatOpen, setFormatOpen] = useState(false);
  const [showJson, setShowJson] = useState(false);
  const [jsonText, setJsonText] = useState("");

  const [pageType, setPageType] = useState<AppPageType>("job");
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [advtNo, setAdvtNo] = useState("");
  const [officialUrl, setOfficialUrl] = useState("");
  const [summary, setSummary] = useState("");
  const [typeFields, setTypeFields] = useState<Record<string, string>>(
    () => emptyManualFields("job")
  );
  const [faqsJson, setFaqsJson] = useState(DEFAULT_FAQS);
  const [advancedJson, setAdvancedJson] = useState("");

  const fieldDefs = useMemo(() => MANUAL_ENTRY_FIELDS[pageType], [pageType]);

  function changePageType(next: AppPageType) {
    setPageType(next);
    setTypeFields(emptyManualFields(next));
    setAdvancedJson("");
    if (showJson && !jsonText.trim()) {
      setJsonText(getPublishJsonExampleString(next));
    }
  }

  function setTypeField(key: string, value: string) {
    setTypeFields((prev) => ({ ...prev, [key]: value }));
  }

  function applyImportToForm(raw: string): string | null {
    const parsed = parseJobImportJson(raw);
    if (!parsed.ok) return parsed.error;

    const d = parsed.data;
    const nextType =
      d.pageType && isAppPageType(d.pageType) ? d.pageType : pageType;
    setPageType(nextType);

    if (d.title != null) setTitle(d.title);
    if (d.department !== undefined) setDepartment(d.department || "");
    if (d.advtNo !== undefined) setAdvtNo(d.advtNo || "");
    if (d.officialUrl !== undefined) setOfficialUrl(d.officialUrl || "");
    if (d.summary !== undefined) setSummary(d.summary || "");

    const fields = d.fields || {};
    const defs = MANUAL_ENTRY_FIELDS[nextType];
    const formKeys = new Set(defs.map((def) => def.key));
    const nextValues = emptyManualFields(nextType);
    const advanced: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(fields)) {
      if (value === null || value === undefined || value === "") continue;
      if (key === "faqs" && Array.isArray(value)) {
        setFaqsJson(JSON.stringify(value, null, 2));
        continue;
      }
      if (formKeys.has(key) && (typeof value !== "object" || value === null)) {
        nextValues[key] = String(value);
        continue;
      }
      advanced[key] = value;
    }

    setTypeFields(nextValues);
    setAdvancedJson(
      Object.keys(advanced).length ? JSON.stringify(advanced, null, 2) : ""
    );
    return null;
  }

  async function createDraft(payload: {
    title: string;
    department: string | null;
    advtNo: string | null;
    officialUrl: string | null;
    summary: string | null;
    pageType: string;
    fields: Record<string, unknown>;
  }) {
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        asUpdate: false,
      }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Failed to create draft");
      return;
    }
    router.push(`/admin/jobs/${data.job.id}`);
  }

  async function submitForm(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    if (faqsJson.trim()) {
      try {
        const faqs = JSON.parse(faqsJson);
        if (!Array.isArray(faqs)) {
          setError("FAQs must be a JSON array of { q, a }");
          return;
        }
      } catch {
        setError("FAQs JSON is invalid");
        return;
      }
    }
    if (advancedJson.trim()) {
      try {
        const adv = JSON.parse(advancedJson);
        if (!adv || typeof adv !== "object" || Array.isArray(adv)) {
          setError("Advanced fields must be a JSON object");
          return;
        }
      } catch {
        setError("Advanced fields JSON is invalid");
        return;
      }
    }

    const fields = buildFieldsFromManualForm(pageType, typeFields, {
      faqsJson,
      advancedJson,
      officialUrl,
    });

    await createDraft({
      title: title.trim(),
      department: department.trim() || null,
      advtNo: advtNo.trim() || null,
      officialUrl: officialUrl.trim() || null,
      summary: summary.trim() || null,
      pageType,
      fields,
    });
  }

  async function submitFromJson() {
    const parsed = parseJobImportJson(jsonText);
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }
    const d = parsed.data;
    const t = (d.title || title || "").trim();
    if (!t) {
      setError("JSON must include a title (or fill the title field above)");
      return;
    }
    const pt =
      d.pageType && isAppPageType(d.pageType) ? d.pageType : pageType;

    await createDraft({
      title: t,
      department:
        d.department !== undefined
          ? d.department
          : department.trim() || null,
      advtNo: d.advtNo !== undefined ? d.advtNo : advtNo.trim() || null,
      officialUrl:
        d.officialUrl !== undefined
          ? d.officialUrl
          : officialUrl.trim() || null,
      summary: d.summary !== undefined ? d.summary : summary.trim() || null,
      pageType: pt,
      fields: d.fields || {},
    });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <JsonFormatModal
        open={formatOpen}
        onClose={() => setFormatOpen(false)}
        initialPageType={pageType}
        onUseFormat={(json) => {
          setJsonText(json);
          setShowJson(true);
          const err = applyImportToForm(json);
          if (err) setError(err);
          else setError("");
        }}
      />

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold">
            Manual entry
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Create any page type (recruitment, result, admit card, syllabus, …)
            using the form or JSON. Enter only facts from the official notice.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setFormatOpen(true)}
          >
            JSON format
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setShowJson((v) => !v);
              if (!jsonText) {
                setJsonText(getPublishJsonExampleString(pageType));
              }
            }}
          >
            {showJson ? "Hide JSON" : "Fill from JSON"}
          </button>
        </div>
      </header>

      {showJson && (
        <section className="card space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">Fill from JSON</h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() =>
                  setJsonText(getPublishJsonExampleString(pageType))
                }
              >
                Load {PAGE_TYPE_LABEL[pageType].en} template
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  const err = applyImportToForm(jsonText);
                  setError(err || "");
                  if (!err) setError("");
                }}
              >
                Apply JSON to form
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={busy}
                onClick={() => void submitFromJson()}
              >
                {busy ? "Creating…" : "Create draft from JSON"}
              </button>
            </div>
          </div>
          <p className="text-xs text-[var(--muted)]">
            Paste a full publish JSON object (with <code>pageType</code> and{" "}
            <code>fields</code>), or apply it into the form below and edit
            before creating.
          </p>
          <textarea
            className="field min-h-48 font-mono text-xs"
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            spellCheck={false}
            aria-label="Publish JSON"
          />
        </section>
      )}

      <form onSubmit={submitForm} className="card space-y-4">
        <div>
          <label className="label">Page type</label>
          <select
            className="field"
            value={pageType}
            onChange={(e) => {
              const v = e.target.value;
              if (isAppPageType(v)) changePageType(v);
            }}
          >
            {PUBLISH_JSON_PAGE_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label} ({opt.value})
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Form fields and JSON templates change with the selected type.
          </p>
        </div>

        <div>
          <label className="label">Title</label>
          <input
            className="field"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={`${PAGE_TYPE_LABEL[pageType].en} title`}
          />
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <label className="label">Department / authority</label>
            <input
              className="field"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Advertisement / reference no.</label>
            <input
              className="field"
              value={advtNo}
              onChange={(e) => setAdvtNo(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="label">Official URL</label>
          <input
            className="field"
            value={officialUrl}
            onChange={(e) => setOfficialUrl(e.target.value)}
            placeholder="https://…"
          />
        </div>

        <div>
          <label className="label">Summary</label>
          <textarea
            className="field min-h-24"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
        </div>

        <fieldset className="space-y-3 rounded-lg border border-[var(--border)] p-3">
          <legend className="px-1 text-sm font-semibold">
            {PAGE_TYPE_LABEL[pageType].en} details
          </legend>
          <div className="grid gap-3 md:grid-cols-2">
            {fieldDefs.map((def) => (
              <div
                key={def.key}
                className={def.multiline ? "md:col-span-2" : undefined}
              >
                <label className="label">{def.label}</label>
                {def.multiline ? (
                  <textarea
                    className="field min-h-20"
                    value={typeFields[def.key] || ""}
                    placeholder={def.placeholder}
                    onChange={(e) => setTypeField(def.key, e.target.value)}
                  />
                ) : (
                  <input
                    className="field"
                    value={typeFields[def.key] || ""}
                    placeholder={def.placeholder}
                    onChange={(e) => setTypeField(def.key, e.target.value)}
                  />
                )}
              </div>
            ))}
          </div>
        </fieldset>

        <div>
          <label className="label">FAQs (JSON array)</label>
          <textarea
            className="field min-h-28 font-mono text-xs"
            value={faqsJson}
            onChange={(e) => setFaqsJson(e.target.value)}
            spellCheck={false}
          />
          <p className="mt-1 text-xs text-[var(--muted)]">
            Shown as Frequently asked questions on the public page. Use{" "}
            <code>{`[{ "q": "…", "a": "…" }]`}</code>.
          </p>
        </div>

        <div>
          <label className="label">
            Advanced / nested fields (JSON object, optional)
          </label>
          <textarea
            className="field min-h-32 font-mono text-xs"
            value={advancedJson}
            onChange={(e) => setAdvancedJson(e.target.value)}
            spellCheck={false}
            placeholder={`Example for ${pageType}: subjects, courses, papers, links, downloadLink, cutoffTable, …`}
          />
          <p className="mt-1 text-xs text-[var(--muted)]">
            Use <strong>JSON format</strong> for a full example of nested keys
            (subjects, courses, objection window, documents, etc.).
          </p>
        </div>

        {error && <p className="text-sm text-[var(--danger)]">{error}</p>}

        <div className="flex flex-wrap gap-2">
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "Creating…" : "Create draft"}
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setFormatOpen(true)}
          >
            View {PAGE_TYPE_LABEL[pageType].en} JSON example
          </button>
        </div>
      </form>
    </div>
  );
}
