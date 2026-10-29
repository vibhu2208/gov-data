"use client";

import { useEffect, useState } from "react";

type Dash = {
  settings: { enabled: boolean; shadowMode: boolean; defaultCron: string } | null;
  counts: {
    draft: number;
    review: number;
    published: number;
    pendingReviews: number;
    failedRunsLastHour: number;
  };
  sourceHealth: Array<{
    name: string;
    adapterKey: string;
    active: boolean;
    lastCrawlAt: string | null;
    lastError: string | null;
    zeroItemStreak: number;
    pausedHint: boolean;
  }>;
  recentRuns: Array<{
    id: string;
    status: string;
    itemsFound: number;
    itemsNew: number;
    errors: number;
    startedAt: string;
    source: { name: string };
    message: string | null;
  }>;
};

export default function DashboardPage() {
  const [data, setData] = useState<Dash | null>(null);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then((r) => r.json())
      .then(setData);
    const t = setInterval(() => {
      fetch("/api/admin/dashboard")
        .then((r) => r.json())
        .then(setData);
    }, 15000);
    return () => clearInterval(t);
  }, []);

  if (!data) return <p className="text-[var(--muted)]">Loading dashboard…</p>;

  const cards = [
    { label: "Scraper", value: data.settings?.enabled ? "ON" : "OFF", tone: data.settings?.enabled ? "ok" : "danger" },
    { label: "Drafts", value: data.counts.draft },
    { label: "In review", value: data.counts.review },
    { label: "Published", value: data.counts.published },
    { label: "Review queue", value: data.counts.pendingReviews },
    { label: "Failed (1h)", value: data.counts.failedRunsLastHour },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold">Dashboard</h1>
        <p className="text-sm text-[var(--muted)]">
          Source health, crawl runs, and review backlog. Shadow mode: {data.settings?.shadowMode ? "on" : "off"}.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {cards.map((c) => (
          <div key={c.label} className="card">
            <div className="text-xs uppercase tracking-wide text-[var(--muted)]">{c.label}</div>
            <div
              className="mt-2 text-2xl font-semibold"
              style={{
                color: c.tone === "ok" ? "var(--ok)" : c.tone === "danger" ? "var(--danger)" : undefined,
              }}
            >
              {c.value}
            </div>
          </div>
        ))}
      </div>

      <section className="card">
        <h2 className="mb-3 text-lg font-semibold">Source health</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-[var(--muted)]">
              <tr>
                <th className="pb-2 pr-3">Source</th>
                <th className="pb-2 pr-3">Active</th>
                <th className="pb-2 pr-3">Last crawl</th>
                <th className="pb-2 pr-3">Zero streak</th>
                <th className="pb-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.sourceHealth.map((s) => (
                <tr key={s.adapterKey} className="border-t border-[var(--border)]">
                  <td className="py-2 pr-3">{s.name}</td>
                  <td className="py-2 pr-3">{s.active ? "yes" : "no"}</td>
                  <td className="py-2 pr-3">{s.lastCrawlAt ? new Date(s.lastCrawlAt).toLocaleString() : "—"}</td>
                  <td className="py-2 pr-3">{s.zeroItemStreak}</td>
                  <td className="py-2">
                    {s.pausedHint ? (
                      <span className="badge bg-[color-mix(in_srgb,var(--warn)_25%,transparent)] text-[var(--warn)]">
                        check
                      </span>
                    ) : (
                      <span className="badge bg-[color-mix(in_srgb,var(--ok)_25%,transparent)] text-[var(--ok)]">
                        ok
                      </span>
                    )}
                    {s.lastError && <div className="mt-1 max-w-md truncate text-xs text-[var(--danger)]">{s.lastError}</div>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2 className="mb-3 text-lg font-semibold">Recent crawl runs</h2>
        <ul className="space-y-2 text-sm">
          {data.recentRuns.length === 0 && <li className="text-[var(--muted)]">No runs yet.</li>}
          {data.recentRuns.map((r) => (
            <li key={r.id} className="flex flex-wrap gap-3 border-t border-[var(--border)] py-2 first:border-0">
              <span className="font-medium">{r.source.name}</span>
              <span className="text-[var(--muted)]">{new Date(r.startedAt).toLocaleString()}</span>
              <span>{r.status}</span>
              <span>
                found {r.itemsFound} / new {r.itemsNew} / err {r.errors}
              </span>
              {r.message && <span className="text-[var(--muted)]">{r.message}</span>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
