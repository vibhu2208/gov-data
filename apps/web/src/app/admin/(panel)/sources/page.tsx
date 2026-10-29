"use client";

import { useEffect, useState } from "react";

type Source = {
  id: string;
  name: string;
  domain: string;
  listUrl: string;
  frequencyCron: string;
  tier: string;
  adapterKey: string;
  active: boolean;
  robotsNotes: string | null;
  lastCrawlAt: string | null;
  lastError: string | null;
};

export default function SourcesPage() {
  const [sources, setSources] = useState<Source[]>([]);
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/admin/sources");
    const data = await res.json();
    setSources(data.sources || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function update(id: string, patch: Partial<Source>) {
    setMsg("");
    const res = await fetch("/api/admin/sources", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (!res.ok) {
      setMsg("Update failed");
      return;
    }
    await load();
    setMsg("Updated.");
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold">Sources</h1>
        <p className="text-sm text-[var(--muted)]">Enable sources and set per-source cron. Start with SSC.</p>
      </header>
      {msg && <p className="text-sm text-[var(--muted)]">{msg}</p>}
      <div className="space-y-4">
        {sources.map((s) => (
          <div key={s.id} className="card space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">{s.name}</h2>
                <p className="text-sm text-[var(--muted)]">
                  {s.adapterKey} · {s.domain} · tier {s.tier}
                </p>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={s.active}
                  onChange={(e) => update(s.id, { active: e.target.checked })}
                />
                Active
              </label>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <label className="label">List URL</label>
                <input
                  className="field"
                  defaultValue={s.listUrl}
                  onBlur={(e) => {
                    if (e.target.value !== s.listUrl) update(s.id, { listUrl: e.target.value });
                  }}
                />
              </div>
              <div>
                <label className="label">Frequency cron</label>
                <input
                  className="field"
                  defaultValue={s.frequencyCron}
                  onBlur={(e) => {
                    if (e.target.value !== s.frequencyCron) update(s.id, { frequencyCron: e.target.value });
                  }}
                />
              </div>
            </div>
            {s.robotsNotes && <p className="text-xs text-[var(--muted)]">{s.robotsNotes}</p>}
            {s.lastError && <p className="text-xs text-[var(--danger)]">{s.lastError}</p>}
            <p className="text-xs text-[var(--muted)]">
              Last crawl: {s.lastCrawlAt ? new Date(s.lastCrawlAt).toLocaleString() : "never"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
