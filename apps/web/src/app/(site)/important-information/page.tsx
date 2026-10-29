import type { Metadata } from "next";
import {
  CategoryListingPage,
  categoryListingMetadata,
} from "@/lib/category-listing";

export const dynamic = "force-dynamic";

type Props = { searchParams: { lang?: string; page?: string } };

export const metadata: Metadata =
  categoryListingMetadata("important_information");

export default function ImportantInformationIndexPage({ searchParams }: Props) {
  return (
    <CategoryListingPage
      pageType="important_information"
      searchParams={searchParams}
    />
  );
}
