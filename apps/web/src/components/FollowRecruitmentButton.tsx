"use client";

import Link from "next/link";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";

type FollowState = {
  isFollowing: boolean;
  isBookmarked: boolean;
  applicationStatus: string;
  rowId: string | null;
} | null;

type Props = {
  recruitmentId: string;
  initial: FollowState;
  loggedIn: boolean;
  lang?: Lang;
};

const APP_OPTIONS = [
  { value: "not_set", en: "Not set", hi: "सेट नहीं" },
  { value: "interested", en: "Interested", hi: "रुचि" },
  { value: "applied", en: "Applied (self-reported)", hi: "आवेदन किया (स्वयं)" },
  { value: "not_applied", en: "Not applied", hi: "आवेदन नहीं" },
] as const;

export function FollowRecruitmentButton({
  recruitmentId,
  initial,
  loggedIn,
  lang = "en",
}: Props) {
  const [state, setState] = useState(
    initial || {
      isFollowing: false,
      isBookmarked: false,
      applicationStatus: "not_set",
      rowId: null,
    }
  );
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function save(patch: {
    isFollowing?: boolean;
    isBookmarked?: boolean;
    applicationStatus?: string;
  }) {
    if (!loggedIn) return;
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/me/recruitments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recruitmentId, ...patch }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "Failed");
        return;
      }
      const row = data.recruitment;
      setState({
        isFollowing: row.isFollowing,
        isBookmarked: row.isBookmarked,
        applicationStatus: row.applicationStatus,
        rowId: row.id,
      });
    } catch {
      setMsg(lang === "hi" ? "त्रुटि" : "Error");
    } finally {
      setBusy(false);
    }
  }

  if (!loggedIn) {
    return (
      <div className="mx-auto max-w-6xl px-4 pt-4">
        <div className="rounded-md border border-navy/15 bg-ivory px-4 py-3 text-sm text-charcoal">
          <Link href="/login" className="font-semibold text-terracotta underline">
            {lang === "hi" ? "लॉग इन करें" : "Log in"}
          </Link>{" "}
          {lang === "hi"
            ? "इस भर्ती को फॉलो करने और अपडेट पाने के लिए।"
            : "to follow this recruitment and get update alerts on your dashboard."}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-4">
      <div className="flex flex-wrap items-center gap-2 rounded-md border border-navy/15 bg-white px-4 py-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => save({ isFollowing: !state.isFollowing })}
          className={`rounded px-3 py-1.5 text-sm font-semibold ${
            state.isFollowing
              ? "bg-navy text-white"
              : "border border-navy/30 text-navy hover:bg-ivory"
          }`}
        >
          {state.isFollowing
            ? lang === "hi"
              ? "फॉलो कर रहे हैं"
              : "Following"
            : lang === "hi"
              ? "फॉलो करें"
              : "Follow"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => save({ isBookmarked: !state.isBookmarked })}
          className={`rounded px-3 py-1.5 text-sm font-semibold ${
            state.isBookmarked
              ? "bg-terracotta text-white"
              : "border border-charcoal/25 text-charcoal hover:bg-ivory"
          }`}
        >
          {state.isBookmarked
            ? lang === "hi"
              ? "सहेजा गया"
              : "Saved"
            : lang === "hi"
              ? "सहेजें"
              : "Save"}
        </button>
        <label className="ml-auto flex items-center gap-2 text-sm text-charcoal">
          <span>{lang === "hi" ? "आवेदन स्थिति" : "My application"}</span>
          <select
            disabled={busy}
            value={state.applicationStatus}
            onChange={(e) => save({ applicationStatus: e.target.value })}
            className="rounded border border-charcoal/20 px-2 py-1.5 text-sm"
          >
            {APP_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {lang === "hi" ? o.hi : o.en}
              </option>
            ))}
          </select>
        </label>
        {msg ? <span className="text-xs text-red-700">{msg}</span> : null}
      </div>
      <p className="mt-1 text-xs text-charcoal/60">
        {lang === "hi"
          ? "आवेदन स्थिति स्वयं-रिपोर्टेड है, आधिकारिक पुष्टि नहीं।"
          : "Application status is self-reported, not officially verified."}
      </p>
    </div>
  );
}
