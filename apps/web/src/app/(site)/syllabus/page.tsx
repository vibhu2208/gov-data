import type { Metadata } from "next";
import {
  CategoryListingPage,
  categoryListingMetadata,
} from "@/lib/category-listing";

export const dynamic = "force-dynamic";

type Props = { searchParams: { lang?: string; page?: string } };

export const metadata: Metadata = categoryListingMetadata("syllabus");

export default function SyllabusIndexPage({ searchParams }: Props) {
  return (
    <CategoryListingPage pageType="syllabus" searchParams={searchParams} />
  );
}
