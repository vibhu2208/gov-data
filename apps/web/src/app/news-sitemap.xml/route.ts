import { contentPath, listPublicJobs } from "@/lib/jobs";
import { getSiteUrl } from "@/lib/site";

export const revalidate = 300;

export async function GET() {
  const base = getSiteUrl();
  const since = new Date(Date.now() - 48 * 60 * 60 * 1000);
  const jobs = await listPublicJobs({ take: 500 });
  const recent = jobs.filter((j) => {
    const d = j.verifiedAt || j.updatedAt;
    return d >= since;
  });

  const urls = recent
    .map((job) => {
      const loc = `${base}${contentPath(job.pageType, job.slug)}`;
      const pub = (job.verifiedAt || job.updatedAt).toISOString();
      return `<url><loc>${escapeXml(loc)}</loc><news:news><news:publication><news:name>MyGovResult</news:name><news:language>en</news:language></news:publication><news:publication_date>${pub}</news:publication_date><news:title>${escapeXml(job.title)}</news:title></news:news></url>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urls}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}

function escapeXml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
