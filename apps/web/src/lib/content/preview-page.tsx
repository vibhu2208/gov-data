import type { Metadata } from "next";
import { CategoryContentDetail } from "@/components/content-detail/CategoryContentDetail";
import {
  getContentPreview,
  getExpectedResultPreview,
} from "@/data/content-previews";
import type { ContentPageType } from "@/lib/content/page-types";
import type { Lang } from "@/lib/i18n";
import { SITE_NAME } from "@/lib/site";

export function previewMetadata(label: string): Metadata {
  return {
    title: `${label} preview | ${SITE_NAME}`,
    robots: { index: false, follow: false },
  };
}

export function ContentPreviewPage({
  category,
  lang,
  variant,
}: {
  category: ContentPageType;
  lang: Lang;
  variant?: "expected-result";
}) {
  const detail =
    variant === "expected-result"
      ? getExpectedResultPreview(lang)
      : getContentPreview(category, lang);
  return <CategoryContentDetail detail={detail} lang={lang} />;
}

export function langFromSearch(searchParams: { lang?: string }): Lang {
  return (searchParams.lang === "hi" ? "hi" : "en") as Lang;
}
