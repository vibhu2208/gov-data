import {
  ContentPreviewPage,
  langFromSearch,
  previewMetadata,
} from "@/lib/content/preview-page";

export const dynamic = "force-dynamic";
export const metadata = previewMetadata("Syllabus");

type Props = { searchParams: { lang?: string } };

export default function SyllabusPreviewPage({ searchParams }: Props) {
  return (
    <ContentPreviewPage
      category="syllabus"
      lang={langFromSearch(searchParams)}
    />
  );
}
