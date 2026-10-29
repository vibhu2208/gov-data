import {
  ContentPreviewPage,
  langFromSearch,
  previewMetadata,
} from "@/lib/content/preview-page";

export const dynamic = "force-dynamic";
export const metadata = previewMetadata("Result");

type Props = { searchParams: { lang?: string } };

export default function ResultPreviewPage({ searchParams }: Props) {
  return (
    <ContentPreviewPage
      category="result"
      lang={langFromSearch(searchParams)}
    />
  );
}
