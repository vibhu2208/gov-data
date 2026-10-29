import type { Metadata } from "next";
import { DetailPage, generateDetailMetadata } from "@/lib/detail-page";
import type { Lang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

type Props = { params: { slug: string }; searchParams: { lang?: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return generateDetailMetadata(params.slug, "job");
}

export default function JobPage({ params, searchParams }: Props) {
  const lang = (searchParams.lang === "hi" ? "hi" : "en") as Lang;
  return <DetailPage slug={params.slug} expectedType="job" lang={lang} />;
}
