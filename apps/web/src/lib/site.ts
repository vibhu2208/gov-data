export const SITE_NAME = "MyGovResult";
export const SITE_TAGLINE_HI = "सरकारी नौकरियों की सही जानकारी";
export const SITE_TAGLINE_EN = "Correct information about government jobs";
export const SITE_DISCLAIMER =
  "MyGovResult is not a government website. Always verify details on the official source before applying.";

export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3001"
  );
}

export function absoluteUrl(path: string): string {
  const base = getSiteUrl();
  if (!path.startsWith("/")) return `${base}/${path}`;
  return `${base}${path}`;
}
