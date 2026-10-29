import {
  ContentPreviewPage,
  langFromSearch,
  previewMetadata,
} from "@/lib/content/preview-page";

export const dynamic = "force-dynamic";
export const metadata = previewMetadata("Outsourcing jobs");

type Props = { searchParams: { lang?: string } };

export default function OutsourcingPreviewPage({ searchParams }: Props) {
  return (
    <ContentPreviewPage
      category="outsourcing"
      lang={langFromSearch(searchParams)}
    />
  );
}
