export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export function normalizePostName(title: string): string {
  return title
    .toLowerCase()
    .replace(/\b(recruitment|notification|advertisement|advt|exam)\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export function buildDedupeKey(
  department: string | null | undefined,
  advtNo: string | null | undefined,
  title: string,
  year: number
): string | null {
  const dept = (department || "").trim().toLowerCase();
  const advt = (advtNo || "").trim().toLowerCase();
  const post = normalizePostName(title);
  if (!dept && !advt && !post) return null;
  return [dept || "unknown", advt || "no-advt", post || "untitled", String(year)].join("|");
}
