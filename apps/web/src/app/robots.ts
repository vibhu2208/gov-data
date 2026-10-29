import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/search", "/api/", "/offline", "/jobs/preview/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
