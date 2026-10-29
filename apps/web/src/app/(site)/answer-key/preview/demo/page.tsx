import {
  ContentPreviewPage,
  langFromSearch,
  previewMetadata,
} from "@/lib/content/preview-page";

export const dynamic = "force-dynamic";
export const metadata = previewMetadata("Answer key");

type Props = { searchParams: { lang?: string } };

export default function AnswerKeyPreviewPage({ searchParams }: Props) {
  return (
    <ContentPreviewPage
      category="answer_key"
      lang={langFromSearch(searchParams)}
    />
  );
}
