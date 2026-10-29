import type { ContentStatus } from "@/lib/content/types";

const LABELS: Record<ContentStatus, { en: string; hi: string; tone: string }> = {
  released: { en: "Released", hi: "जारी", tone: "open" },
  declared: { en: "Declared", hi: "घोषित", tone: "open" },
  upcoming: { en: "Upcoming", hi: "आगामी", tone: "upcoming" },
  extended: { en: "Extended", hi: "विस्तारित", tone: "upcoming" },
  revised: { en: "Revised", hi: "संशोधित", tone: "upcoming" },
  closed: { en: "Closed", hi: "बंद", tone: "closed" },
  provisional: { en: "Provisional", hi: "अनंतिम", tone: "upcoming" },
  final: { en: "Final", hi: "अंतिम", tone: "open" },
  expected: { en: "Expected", hi: "अपेक्षित", tone: "upcoming" },
  not_announced: { en: "Not announced", hi: "घोषित नहीं", tone: "not_announced" },
  available: { en: "Available", hi: "उपलब्ध", tone: "open" },
  cancelled: { en: "Cancelled", hi: "रद्द", tone: "closed" },
};

type Props = {
  status: ContentStatus | null | undefined;
  lang?: "en" | "hi";
};

export function StatusIndicator({ status, lang = "en" }: Props) {
  if (!status) return null;
  const meta = LABELS[status];
  if (!meta) return null;
  return (
    <span className={`jd-badge jd-badge--${meta.tone}`}>{meta[lang]}</span>
  );
}
