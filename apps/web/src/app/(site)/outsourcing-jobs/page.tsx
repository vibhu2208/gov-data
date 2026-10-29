import type { Metadata } from "next";
import {
  CategoryListingPage,
  categoryListingMetadata,
} from "@/lib/category-listing";

export const dynamic = "force-dynamic";

type Props = { searchParams: { lang?: string; page?: string } };

export const metadata: Metadata = categoryListingMetadata("outsourcing");

export default function OutsourcingIndexPage({ searchParams }: Props) {
  return (
    <CategoryListingPage pageType="outsourcing" searchParams={searchParams} />
  );
}
