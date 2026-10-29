"use client";

import { useEffect, useState } from "react";

type Settings = {
  enabled: boolean;
  defaultCron: string;
  rateLimitSeconds: number;
  shadowMode: boolean;
  evidenceRecheckCron: string;
};

export default function ScraperPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch("/api/admin/scraper");
    const data = await res.json();
    setSettings(data.settings);
  }

  useEffect(() => {
    load();
  }, []);

  async function save(patch: Partial<Settings>) {
    setSaving(true);
    setMsg("");
    const res = await fetch("/api/admin/scraper", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setMsg(data.error || "Save failed");
      return;
    }
    setSettings(data.settings);
    setMsg("Saved.");
  }

  async function runNow(adapterKey: string) {
    setMsg("");
    const res = await fetch("/api/admin/scraper", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "run_now", adapterKey }),
    });
    const data = await res.json();
    setMsg(res.ok ? `Queued crawl: ${adapterKey}` : data.error || "Queue failed");
  }

  if (!settings) return <p className="text-[var(--muted)]">Loading…</p>;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold">Scraper control</h1>
        <p className="text-sm text-[var(--muted)]">Start or stop crawling and set the default cron schedule.</p>
      </header>

      <section className="card space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-[var(--muted)]">Global status</span>
          <span
            className="badge"
            style={{
              background: settings.enabled ? "color-mix(in srgb, var(--ok) 25%, transparent)" : "color-mix(in srgb, var(--danger) 25%, transparent)",
              color: settings.enabled ? "var(--ok)" : "var(--danger)",
            }}
          >
            {settings.enabled ? "RUNNING" : "STOPPED"}
          </span>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            className="btn btn-ok"
            disabled={saving || settings.enabled}
            onClick={() => save({ enabled: true })}
          >
            Start scraping
          </button>
          <button
            className="btn btn-danger"
            disabled={saving || !settings.enabled}
            onClick={() => save({ enabled: false })}
          >
            Stop scraping
          </button>
          <button className="btn btn-ghost" onClick={() => runNow("ssc")}>
            Run SSC now
          </button>
          <button
            className="btn btn-ghost"
            onClick={async () => {
              const res = await fetch("/api/admin/scraper", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "run_all_active" }),
              });
              const data = await res.json();
              setMsg(res.ok ? `Queued: ${(data.queued || []).join(", ") || "none"}` : data.error);
            }}
          >
            Run all active
          </button>
        </div>
      </section>

      <section className="card space-y-4">
        <div>
          <label className="label" htmlFor="cron">
            Default cron
          </label>
          <input
            id="cron"
            className="field"
            value={settings.defaultCron}
            onChange={(e) => setSettings({ ...settings, defaultCron: e.target.value })}
            placeholder="*/15 * * * *"
          />
          <p className="mt-1 text-xs text-[var(--muted)]">Hot sources typically use every 10–15 minutes.</p>
        </div>
        <div>
          <label className="label" htmlFor="rate">
            Rate limit (seconds between requests)
          </label>
          <input
            id="rate"
            type="number"
            min={3}
            max={30}
            className="field"
            value={settings.rateLimitSeconds}
            onChange={(e) => setSettings({ ...settings, rateLimitSeconds: Number(e.target.value) })}
          />
        </div>
        <div>
          <label className="label" htmlFor="recheck">
            Evidence recheck cron
          </label>
          <input
            id="recheck"
            className="field"
            value={settings.evidenceRecheckCron}
            onChange={(e) => setSettings({ ...settings, evidenceRecheckCron: e.target.value })}
          />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={settings.shadowMode}
            onChange={(e) => setSettings({ ...settings, shadowMode: e.target.checked })}
          />
          Shadow mode (drafts only, never auto-publish)
        </label>
        <button
          className="btn btn-primary"
          disabled={saving}
          onClick={() =>
            save({
              defaultCron: settings.defaultCron,
              rateLimitSeconds: settings.rateLimitSeconds,
              shadowMode: settings.shadowMode,
              evidenceRecheckCron: settings.evidenceRecheckCron,
            })
          }
        >
          Save settings
        </button>
        {msg && <p className="text-sm text-[var(--muted)]">{msg}</p>}
      </section>
    </div>
  );
}
