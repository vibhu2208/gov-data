"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Job = {
  id: string;
  slug: string;
  title: string;
  department: string | null;
  status: string;
  pageType?: string;
  officialUrl: string | null;
  updatedAt: string;
  validationFlags: Array<{ severity: string; message: string }>;
};

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const q = status ? `?status=${status}` : "";
    fetch(`/api/admin/jobs${q}`)
      .then((r) => r.json())
      .then((d) => setJobs(d.jobs || []));
  }, [status]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold">
            Content drafts
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Drafts from scraper and manual entry (all page types).
          </p>
        </div>
        <Link href="/admin/jobs/new" className="btn btn-primary">
          New manual entry
        </Link>
      </header>
      <select className="field max-w-xs" value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">All statuses</option>
        <option value="draft">draft</option>
        <option value="review">review</option>
        <option value="published">published</option>
        <option value="closed">closed</option>
      </select>
      <div className="space-y-2">
        {jobs.map((j) => (
          <Link key={j.id} href={`/admin/jobs/${j.id}`} className="card block transition hover:border-[var(--accent)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-medium">{j.title}</div>
                <div className="text-xs text-[var(--muted)]">
                  {(j.pageType || "job").replace(/_/g, " ")} ·{" "}
                  {j.department || "—"} · {j.status} ·{" "}
                  {new Date(j.updatedAt).toLocaleString()}
                </div>
              </div>
              <div className="flex gap-1">
                {j.validationFlags?.some((f) => f.severity === "red") && (
                  <span className="badge bg-[color-mix(in_srgb,var(--danger)_25%,transparent)] text-[var(--danger)]">red</span>
                )}
                {j.validationFlags?.some((f) => f.severity === "amber") && (
                  <span className="badge bg-[color-mix(in_srgb,var(--warn)_25%,transparent)] text-[var(--warn)]">amber</span>
                )}
              </div>
            </div>
          </Link>
        ))}
        {jobs.length === 0 && <p className="text-[var(--muted)]">No jobs yet.</p>}
      </div>
    </div>
  );
}
