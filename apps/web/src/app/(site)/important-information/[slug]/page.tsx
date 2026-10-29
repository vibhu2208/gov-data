import type { Metadata } from "next";
import { DetailPage, generateDetailMetadata } from "@/lib/detail-page";
import type { Lang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

type Props = { params: { slug: string }; searchParams: { lang?: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return generateDetailMetadata(params.slug, "important_information");
}

export default function ImportantInformationPage({
  params,
  searchParams,
}: Props) {
  const lang = (searchParams.lang === "hi" ? "hi" : "en") as Lang;
  return (
    <DetailPage
      slug={params.slug}
      expectedType="important_information"
      lang={lang}
    />
  );
}
