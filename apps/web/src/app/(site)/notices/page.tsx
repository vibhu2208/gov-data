import type { Metadata } from "next";
import {
  CategoryListingPage,
  categoryListingMetadata,
} from "@/lib/category-listing";
import { copy, type Lang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

type Props = { searchParams: { lang?: string; page?: string } };

export const metadata: Metadata = {
  ...categoryListingMetadata("notice"),
  title: "Notices",
  description:
    "Official government notices, circulars and corrigenda with verified source links.",
};

export default function NoticesIndexPage({ searchParams }: Props) {
  const lang = (searchParams.lang === "hi" ? "hi" : "en") as Lang;
  return (
    <CategoryListingPage
      pageType="notice"
      searchParams={searchParams}
      subtitle={copy[lang].noticesSub}
      listingPath="/notices"
    />
  );
}
