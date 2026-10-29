import {
  ContentPreviewPage,
  langFromSearch,
  previewMetadata,
} from "@/lib/content/preview-page";

export const dynamic = "force-dynamic";
export const metadata = previewMetadata("Admissions");

type Props = { searchParams: { lang?: string } };

export default function AdmissionsPreviewPage({ searchParams }: Props) {
  return (
    <ContentPreviewPage
      category="admissions"
      lang={langFromSearch(searchParams)}
    />
  );
}
