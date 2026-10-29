import {
  ContentPreviewPage,
  langFromSearch,
  previewMetadata,
} from "@/lib/content/preview-page";

export const dynamic = "force-dynamic";
export const metadata = previewMetadata("Notice");

type Props = { searchParams: { lang?: string } };

export default function NoticePreviewPage({ searchParams }: Props) {
  return (
    <ContentPreviewPage
      category="notice"
      lang={langFromSearch(searchParams)}
    />
  );
}
