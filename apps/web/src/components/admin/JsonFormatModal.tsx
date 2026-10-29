"use client";

import { useEffect, useMemo, useState } from "react";
import { PUBLISH_JSON_FORMAT_NOTES } from "@/lib/admin/publish-json-format";
import {
  getPublishJsonExampleString,
  PUBLISH_JSON_PAGE_TYPE_OPTIONS,
  PUBLISH_JSON_TYPE_NOTES,
} from "@/lib/admin/publish-json-by-type";
import type { AppPageType } from "@/lib/content/page-types";
import { isAppPageType } from "@/lib/content/page-types";

type Props = {
  open: boolean;
  onClose: () => void;
  onUseFormat?: (json: string) => void;
  /** Prefill selector from the editor's current page type */
  initialPageType?: string;
};

export function JsonFormatModal({
  open,
  onClose,
  onUseFormat,
  initialPageType = "job",
}: Props) {
  const [copied, setCopied] = useState(false);
  const [pageType, setPageType] = useState<AppPageType>(
    isAppPageType(initialPageType) ? initialPageType : "job"
  );

  useEffect(() => {
    if (!open) return;
    setPageType(isAppPageType(initialPageType) ? initialPageType : "job");
    setCopied(false);
  }, [open, initialPageType]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const jsonString = useMemo(
    () => getPublishJsonExampleString(pageType),
    [pageType]
  );
  const typeNotes = PUBLISH_JSON_TYPE_NOTES[pageType] || [];

  if (!open) return null;

  async function copyFormat() {
    try {
      await navigator.clipboard.writeText(jsonString);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="json-format-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface,#1a2332)] shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] px-4 py-3">
          <div>
            <h2
              id="json-format-title"
              className="font-[family-name:var(--font-display)] text-lg font-semibold"
            >
              Website publish JSON format
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Choose a page type to see the matching JSON example (including FAQs).
              Paste into Fill from JSON, edit with official facts only, then publish.
            </p>
          </div>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="border-b border-[var(--border)] px-4 py-3">
          <label className="block text-xs font-semibold text-[var(--muted)]">
            Page type
            <select
              className="field mt-1 w-full max-w-sm"
              value={pageType}
              onChange={(e) => {
                const v = e.target.value;
                if (isAppPageType(v)) setPageType(v);
              }}
            >
              {PUBLISH_JSON_PAGE_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label} ({opt.value})
                </option>
              ))}
            </select>
          </label>
        </div>

        <ul className="space-y-1 border-b border-[var(--border)] px-4 py-3 text-xs text-[var(--muted)]">
          {PUBLISH_JSON_FORMAT_NOTES.map((note) => (
            <li key={note}>• {note}</li>
          ))}
          {typeNotes.map((note) => (
            <li key={note}>• {note}</li>
          ))}
        </ul>

        <pre className="min-h-0 flex-1 overflow-auto bg-[#0c121a] p-4 font-mono text-xs leading-relaxed text-[var(--text,#e8eef6)]">
          {jsonString}
        </pre>

        <div className="flex flex-wrap gap-2 border-t border-[var(--border)] px-4 py-3">
          <button type="button" className="btn btn-primary" onClick={copyFormat}>
            {copied ? "Copied" : "Copy format"}
          </button>
          {onUseFormat && (
            <button
              type="button"
              className="btn btn-ok"
              onClick={() => {
                onUseFormat(jsonString);
                onClose();
              }}
            >
              Use this format in editor
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
