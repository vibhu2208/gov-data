import type { Metadata } from "next";
import {
  CategoryListingPage,
  categoryListingMetadata,
} from "@/lib/category-listing";

export const dynamic = "force-dynamic";

type Props = { searchParams: { lang?: string; page?: string } };

export const metadata: Metadata = categoryListingMetadata("admissions");

export default function AdmissionsIndexPage({ searchParams }: Props) {
  return (
    <CategoryListingPage pageType="admissions" searchParams={searchParams} />
  );
}
