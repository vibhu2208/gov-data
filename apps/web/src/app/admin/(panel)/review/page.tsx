"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { JsonFormatModal } from "@/components/admin/JsonFormatModal";
import { parseJobImportJson } from "@/lib/admin/job-form";
import { getPublishJsonExampleString } from "@/lib/admin/publish-json-by-type";

type Task = {
  id: string;
  title: string;
  status: string;
  createdAt: string;
  job: {
    id: string;
    title: string;
    status: string;
    pageType?: string;
    officialUrl: string | null;
    fields: Record<string, unknown> | null;
    validationFlags: Array<{ severity: string; message: string }>;
    notices: Array<{
      extractedText: string | null;
      url: string;
      aiFields: Record<string, unknown> | null;
      aiConfidence: number | null;
      status: string;
    }>;
  } | null;
};

export default function ReviewPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [msg, setMsg] = useState("");
  const [importForJobId, setImportForJobId] = useState<string | null>(null);
  const [jsonText, setJsonText] = useState("");
  const [importBusy, setImportBusy] = useState(false);
  const [formatOpen, setFormatOpen] = useState(false);

  async function load() {
    const res = await fetch("/api/admin/review");
    const data = await res.json();
    setTasks(data.tasks || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function approve(id: string) {
    setMsg("");
    const res = await fetch("/api/admin/review", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "approve" }),
    });
    const data = await res.json();
    if (!res.ok) {
      const flagText = data.flags
        ? data.flags.map((f: { message: string }) => f.message).join("; ")
        : "";
      setMsg((data.error || "Approve failed") + (flagText ? `: ${flagText}` : ""));
      return;
    }
    setMsg(data.published ? "Published to the public site." : "Marked done.");
    setImportForJobId(null);
    await load();
  }

  async function dismiss(id: string) {
    setMsg("");
    await fetch("/api/admin/review", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "done" }),
    });
    await load();
  }

  function openImport(jobId: string, task: Task) {
    setImportForJobId(jobId);
    setMsg("");
    // Prefill with existing fields or AI extract so editor can edit quickly
    const ai = task.job?.notices?.[0]?.aiFields;
    const existing = task.job?.fields;
    if (ai && Object.keys(ai).length) {
      setJsonText(
        JSON.stringify(
          {
            title: task.job?.title,
            officialUrl: task.job?.officialUrl,
            fields: ai,
          },
          null,
          2
        )
      );
    } else if (existing && Object.keys(existing).length) {
      setJsonText(
        JSON.stringify(
          {
            title: task.job?.title,
            officialUrl: task.job?.officialUrl,
            fields: existing,
          },
          null,
          2
        )
      );
    } else {
      setJsonText(
        getPublishJsonExampleString(task.job?.pageType || "job")
      );
    }
  }

  async function applyJson(jobId: string, taskId: string) {
    setImportBusy(true);
    setMsg("");
    const parsed = parseJobImportJson(jsonText);
    if (!parsed.ok) {
      setMsg(parsed.error);
      setImportBusy(false);
      return;
    }
    const body: Record<string, unknown> = {
      fields: parsed.data.fields,
    };
    if (parsed.data.title !== undefined) body.title = parsed.data.title;
    if (parsed.data.department !== undefined) body.department = parsed.data.department;
    if (parsed.data.advtNo !== undefined) body.advtNo = parsed.data.advtNo;
    if (parsed.data.officialUrl !== undefined) {
      body.officialUrl = parsed.data.officialUrl;
    }
    if (parsed.data.summary !== undefined) body.summary = parsed.data.summary;
    if (parsed.data.pageType !== undefined) body.pageType = parsed.data.pageType;

    const res = await fetch(`/api/admin/jobs/${jobId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setImportBusy(false);
    if (!res.ok) {
      setMsg(data.error || "Failed to apply JSON");
      return;
    }
    setMsg("JSON applied to draft. Review flags, then Approve & publish.");
    await load();
    // Keep panel open so user can publish next
    setImportForJobId(jobId);
    void taskId;
  }

  async function applyJsonAndPublish(jobId: string, taskId: string) {
    setImportBusy(true);
    setMsg("");
    const parsed = parseJobImportJson(jsonText);
    if (!parsed.ok) {
      setMsg(parsed.error);
      setImportBusy(false);
      return;
    }
    const body: Record<string, unknown> = {
      fields: parsed.data.fields,
    };
    if (parsed.data.title !== undefined) body.title = parsed.data.title;
    if (parsed.data.department !== undefined) body.department = parsed.data.department;
    if (parsed.data.advtNo !== undefined) body.advtNo = parsed.data.advtNo;
    if (parsed.data.officialUrl !== undefined) {
      body.officialUrl = parsed.data.officialUrl;
    }
    if (parsed.data.summary !== undefined) body.summary = parsed.data.summary;
    if (parsed.data.pageType !== undefined) body.pageType = parsed.data.pageType;

    const saveRes = await fetch(`/api/admin/jobs/${jobId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const saveData = await saveRes.json();
    if (!saveRes.ok) {
      setImportBusy(false);
      setMsg(saveData.error || "Failed to apply JSON");
      return;
    }
    setImportBusy(false);
    await approve(taskId);
  }

  return (
    <div className="space-y-6">
      <JsonFormatModal
        open={formatOpen}
        onClose={() => setFormatOpen(false)}
        initialPageType={
          tasks.find((t) => t.job?.id === importForJobId)?.job?.pageType ||
          tasks[0]?.job?.pageType ||
          "job"
        }
        onUseFormat={(json) => {
          setJsonText(json);
          if (!importForJobId && tasks[0]?.job) {
            setImportForJobId(tasks[0].job.id);
          }
        }}
      />
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold">
            Review queue
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Use <strong>Fill from JSON</strong> to paste job data, then{" "}
            <strong>Approve &amp; publish</strong> to push it to the public website.
            Official URL is required (can be inside the JSON).
          </p>
          {msg && <p className="mt-2 text-sm text-[var(--ok,#2e7d32)]">{msg}</p>}
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setFormatOpen(true)}
        >
          JSON format
        </button>
      </header>
      <div className="space-y-3">
        {tasks.map((t) => {
          const hasRed = t.job?.validationFlags?.some((f) => f.severity === "red");
          const importing = t.job && importForJobId === t.job.id;
          return (
            <div key={t.id} className="card space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-medium">{t.title}</div>
                  <div className="text-xs text-[var(--muted)]">
                    {new Date(t.createdAt).toLocaleString()}
                    {t.job ? ` · job status: ${t.job.status}` : ""}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {t.job && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => openImport(t.job!.id, t)}
                    >
                      Fill from JSON
                    </button>
                  )}
                  {t.job && (
                    <Link className="btn btn-ghost" href={`/admin/jobs/${t.job.id}`}>
                      Open draft
                    </Link>
                  )}
                  {t.job?.officialUrl && (
                    <a
                      className="btn btn-ghost"
                      href={t.job.officialUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Official
                    </a>
                  )}
                  <button
                    className="btn btn-ok"
                    onClick={() => approve(t.id)}
                    disabled={Boolean(hasRed)}
                    title={hasRed ? "Fix red validation flags before publishing" : ""}
                  >
                    Approve &amp; publish
                  </button>
                  <button className="btn btn-ghost" onClick={() => dismiss(t.id)}>
                    Dismiss
                  </button>
                </div>
              </div>

              {importing && t.job && (
                <div className="space-y-2 rounded-lg border border-[var(--accent)]/40 bg-[#0c121a] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium">
                      Paste JSON — fields will be saved to this draft
                    </p>
                    <button
                      type="button"
                      className="btn btn-ghost text-xs"
                      onClick={() => {
                        setImportForJobId(null);
                        setJsonText("");
                      }}
                    >
                      Close
                    </button>
                  </div>
                  <p className="text-xs text-[var(--muted)]">
                    Accepts a full object with <code>fields</code>, or a flat fields object
                    (including AI extraction JSON).
                  </p>
                  <textarea
                    className="field min-h-56 font-mono text-xs"
                    value={jsonText}
                    onChange={(e) => setJsonText(e.target.value)}
                    spellCheck={false}
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={importBusy}
                      onClick={() => applyJson(t.job!.id, t.id)}
                    >
                      {importBusy ? "Saving…" : "Apply JSON to draft"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ok"
                      disabled={importBusy}
                      onClick={() => applyJsonAndPublish(t.job!.id, t.id)}
                      title="Save JSON then publish to the public website"
                    >
                      Apply JSON &amp; publish
                    </button>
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
                      onClick={() =>
                        setJsonText(
                          getPublishJsonExampleString(t.job?.pageType || "job")
                        )
                      }
                    >
                      Load full template
                    </button>
                  </div>
                </div>
              )}

              {t.job?.validationFlags?.length ? (
                <ul className="text-sm">
                  {t.job.validationFlags.map((f, i) => (
                    <li
                      key={i}
                      style={{
                        color: f.severity === "red" ? "var(--danger)" : "var(--warn)",
                      }}
                    >
                      [{f.severity}] {f.message}
                    </li>
                  ))}
                </ul>
              ) : null}
              {t.job?.notices?.[0] && !importing && (
                <div className="rounded-lg border border-[var(--border)] bg-[#0c121a] p-3 text-xs">
                  <div className="mb-1 font-medium text-[var(--muted)]">
                    Extracted preview
                    {t.job.notices[0].aiConfidence != null
                      ? ` · ${Math.round(t.job.notices[0].aiConfidence * 100)}% confidence`
                      : ""}
                  </div>
                  {t.job.notices[0].aiFields &&
                  Object.keys(t.job.notices[0].aiFields).length ? (
                    <ul className="grid gap-1 md:grid-cols-2">
                      {Object.entries(t.job.notices[0].aiFields)
                        .filter(
                          ([k, v]) =>
                            k !== "_raw" &&
                            k !== "fieldPages" &&
                            v !== null &&
                            v !== undefined &&
                            v !== ""
                        )
                        .slice(0, 8)
                        .map(([k, v]) => (
                          <li key={k}>
                            <span className="text-[var(--accent)]">{k}</span>:{" "}
                            {typeof v === "object"
                              ? JSON.stringify(v)
                              : String(v)}
                          </li>
                        ))}
                    </ul>
                  ) : (
                    <p className="text-[var(--muted)]">
                      {t.job.notices[0].extractedText
                        ? `${t.job.notices[0].extractedText.slice(0, 220)}…`
                        : "No extraction yet — use Fill from JSON or open draft."}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
        {tasks.length === 0 && <p className="text-[var(--muted)]">Queue empty.</p>}
      </div>
    </div>
  );
}
