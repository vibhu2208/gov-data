"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { ALL_PAGE_TYPES, PAGE_TYPE_LABEL } from "@/lib/content/page-types";
import { copy, type Lang } from "@/lib/i18n";

type Props = {
  departments: string[];
  basePath?: string;
};

export function FilterBar({ departments, basePath = "/search" }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const lang = (searchParams.get("lang") === "hi" ? "hi" : "en") as Lang;
  const t = copy[lang];
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [department, setDepartment] = useState(searchParams.get("department") || "");
  const [state, setState] = useState(searchParams.get("state") || "");
  const [qualification, setQualification] = useState(
    searchParams.get("qualification") || ""
  );
  const [pageType, setPageType] = useState(searchParams.get("type") || "");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (department) params.set("department", department);
    if (state.trim()) params.set("state", state.trim());
    if (qualification.trim()) params.set("qualification", qualification.trim());
    if (pageType) params.set("type", pageType);
    if (lang === "hi") params.set("lang", "hi");
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  return (
    <form onSubmit={onSubmit} className="card-panel space-y-4">
      <p className="text-sm font-semibold text-navy">{t.filters}</p>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={t.searchPlaceholder}
        className="w-full rounded-lg border border-navy/15 bg-ivory/50 px-3 py-2.5 text-sm outline-none focus:border-navy focus:bg-white focus:ring-1 focus:ring-navy"
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <select
          value={pageType}
          onChange={(e) => setPageType(e.target.value)}
          className="rounded-lg border border-navy/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-navy"
          aria-label={t.contentType}
        >
          <option value="">{t.allTypes}</option>
          {ALL_PAGE_TYPES.map((pt) => (
            <option key={pt} value={pt}>
              {PAGE_TYPE_LABEL[pt][lang]}
            </option>
          ))}
        </select>
        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="rounded-lg border border-navy/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-navy"
        >
          <option value="">{t.allDepartments}</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <input
          value={state}
          onChange={(e) => setState(e.target.value)}
          placeholder={t.state}
          className="rounded-lg border border-navy/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-navy"
        />
        <input
          value={qualification}
          onChange={(e) => setQualification(e.target.value)}
          placeholder={t.qualification}
          className="rounded-lg border border-navy/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-navy"
        />
      </div>
      <button type="submit" className="btn-primary">
        {t.search}
      </button>
    </form>
  );
}
