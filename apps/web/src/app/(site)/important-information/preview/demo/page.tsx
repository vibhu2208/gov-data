import {
  ContentPreviewPage,
  langFromSearch,
  previewMetadata,
} from "@/lib/content/preview-page";

export const dynamic = "force-dynamic";
export const metadata = previewMetadata("Important information");

type Props = { searchParams: { lang?: string } };

export default function ImportantInformationPreviewPage({
  searchParams,
}: Props) {
  return (
    <ContentPreviewPage
      category="important_information"
      lang={langFromSearch(searchParams)}
    />
  );
}
