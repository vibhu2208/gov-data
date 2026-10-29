import type { Metadata } from "next";
import {
  CategoryListingPage,
  categoryListingMetadata,
} from "@/lib/category-listing";

export const dynamic = "force-dynamic";

type Props = { searchParams: { lang?: string; page?: string } };

export const metadata: Metadata = categoryListingMetadata("job");

export default function JobsIndexPage({ searchParams }: Props) {
  return (
    <CategoryListingPage
      pageType="job"
      searchParams={searchParams}
      subtitle="Latest government recruitment notifications with official source links."
    />
  );
}
