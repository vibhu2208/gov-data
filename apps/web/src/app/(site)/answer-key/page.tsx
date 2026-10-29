import type { Metadata } from "next";
import {
  CategoryListingPage,
  categoryListingMetadata,
} from "@/lib/category-listing";

export const dynamic = "force-dynamic";

type Props = { searchParams: { lang?: string; page?: string } };

export const metadata: Metadata = categoryListingMetadata("answer_key");

export default function AnswerKeyIndexPage({ searchParams }: Props) {
  return (
    <CategoryListingPage pageType="answer_key" searchParams={searchParams} />
  );
}
