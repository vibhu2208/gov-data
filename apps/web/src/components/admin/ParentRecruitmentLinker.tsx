"use client";

import { useEffect, useState } from "react";

type RecruitmentHit = {
  id: string;
  slug: string;
  title: string;
  department: string | null;
  advtNo: string | null;
  status: string;
};

type Linked = {
  id: string;
  recruitment: RecruitmentHit;
};

type Props = {
  linked: Linked[];
  onChange: (recruitmentIds: string[]) => void;
};

export function ParentRecruitmentLinker({ linked, onChange }: Props) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<RecruitmentHit[]>([]);
  const [selected, setSelected] = useState<RecruitmentHit[]>(
    linked.map((l) => l.recruitment)
  );
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    setSelected(linked.map((l) => l.recruitment));
  }, [linked]);

  useEffect(() => {
    onChange(selected.map((s) => s.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  async function search() {
    setSearching(true);
    try {
      const res = await fetch(
        `/api/admin/recruitments/search?q=${encodeURIComponent(q)}`
      );
      const data = await res.json();
      if (res.ok) setHits(data.recruitments || []);
    } finally {
      setSearching(false);
    }
  }

  function add(hit: RecruitmentHit) {
    if (selected.some((s) => s.id === hit.id)) return;
    setSelected((prev) => [...prev, hit]);
  }

  function remove(id: string) {
    setSelected((prev) => prev.filter((s) => s.id !== id));
  }

  return (
    <section className="card space-y-3">
      <h2 className="font-semibold text-lg">Related recruitments</h2>
      <p className="text-sm text-[var(--muted)]">
        Link this update to one or more master recruitments. The first linked
        item is used as the primary parent. Do not create duplicate master jobs
        for admit cards or results.
      </p>

      {selected.length > 0 ? (
        <ul className="space-y-2">
          {selected.map((s, i) => (
            <li
              key={s.id}
              className="flex items-start justify-between gap-2 rounded border border-[var(--border)] px-3 py-2 text-sm"
            >
              <div>
                {i === 0 ? (
                  <span className="mr-2 rounded bg-[var(--primary)]/10 px-1.5 py-0.5 text-xs font-semibold">
                    Primary
                  </span>
                ) : null}
                <strong>{s.title}</strong>
                <div className="text-xs text-[var(--muted)]">
                  {s.department || "—"}
                  {s.advtNo ? ` · ${s.advtNo}` : ""} · {s.slug}
                </div>
              </div>
              <button
                type="button"
                className="text-xs text-red-700 underline"
                onClick={() => remove(s.id)}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-[var(--muted)]">No parent linked yet.</p>
      )}

      <div className="flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              search();
            }
          }}
          placeholder="Search by title, org, advt no, year…"
          className="input flex-1"
        />
        <button type="button" className="btn" onClick={search} disabled={searching}>
          {searching ? "…" : "Search"}
        </button>
      </div>

      {hits.length > 0 ? (
        <ul className="max-h-48 space-y-1 overflow-y-auto rounded border border-[var(--border)] p-2 text-sm">
          {hits.map((h) => (
            <li key={h.id} className="flex items-center justify-between gap-2 py-1">
              <span>
                {h.title}
                <span className="block text-xs text-[var(--muted)]">
                  {h.department || "—"}
                  {h.advtNo ? ` · ${h.advtNo}` : ""}
                </span>
              </span>
              <button
                type="button"
                className="btn text-xs"
                onClick={() => add(h)}
                disabled={selected.some((s) => s.id === h.id)}
              >
                Link
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
