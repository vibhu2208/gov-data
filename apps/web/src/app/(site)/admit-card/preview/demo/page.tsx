import {
  ContentPreviewPage,
  langFromSearch,
  previewMetadata,
} from "@/lib/content/preview-page";

export const dynamic = "force-dynamic";
export const metadata = previewMetadata("Admit card");

type Props = { searchParams: { lang?: string } };

export default function AdmitCardPreviewPage({ searchParams }: Props) {
  return (
    <ContentPreviewPage
      category="admit_card"
      lang={langFromSearch(searchParams)}
    />
  );
}
