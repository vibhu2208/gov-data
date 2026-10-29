"use client";

import { useEffect, useState } from "react";

type Notice = {
  id: string;
  title: string;
  url: string;
  status: string;
  sha256: string | null;
  pdfS3Key: string | null;
  fetchedAt: string | null;
  source: { name: string };
  job: { id: string; title: string } | null;
};

export default function NoticesPage() {
  const [notices, setNotices] = useState<Notice[]>([]);

  useEffect(() => {
    fetch("/api/admin/notices")
      .then((r) => r.json())
      .then((d) => setNotices(d.notices || []));
  }, []);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold">Notices</h1>
        <p className="text-sm text-[var(--muted)]">Fetched evidence with hashes and storage keys.</p>
      </header>
      <div className="space-y-2">
        {notices.map((n) => (
          <div key={n.id} className="card text-sm">
            <div className="font-medium">{n.title}</div>
            <div className="text-[var(--muted)]">
              {n.source.name} · {n.status} · {n.fetchedAt ? new Date(n.fetchedAt).toLocaleString() : "not fetched"}
            </div>
            <a className="text-[var(--accent)] underline" href={n.url} target="_blank" rel="noreferrer">
              {n.url}
            </a>
            {n.pdfS3Key && <div className="text-xs">Storage: {n.pdfS3Key}</div>}
            {n.sha256 && <div className="truncate text-xs text-[var(--muted)]">SHA-256: {n.sha256}</div>}
            {n.job && <div className="text-xs">Job: {n.job.title}</div>}
          </div>
        ))}
        {notices.length === 0 && <p className="text-[var(--muted)]">No notices yet.</p>}
      </div>
    </div>
  );
}
