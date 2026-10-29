import type { Metadata } from "next";
import {
  CategoryListingPage,
  categoryListingMetadata,
} from "@/lib/category-listing";

export const dynamic = "force-dynamic";

type Props = { searchParams: { lang?: string; page?: string } };

export const metadata: Metadata = categoryListingMetadata("certificate");

export default function CertificateIndexPage({ searchParams }: Props) {
  return (
    <CategoryListingPage pageType="certificate" searchParams={searchParams} />
  );
}
