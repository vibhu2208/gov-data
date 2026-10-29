import type { Metadata } from "next";
import {
  CategoryListingPage,
  categoryListingMetadata,
} from "@/lib/category-listing";

export const dynamic = "force-dynamic";

type Props = { searchParams: { lang?: string; page?: string } };

export const metadata: Metadata = categoryListingMetadata("admit_card");

export default function AdmitCardIndexPage({ searchParams }: Props) {
  return (
    <CategoryListingPage pageType="admit_card" searchParams={searchParams} />
  );
}
