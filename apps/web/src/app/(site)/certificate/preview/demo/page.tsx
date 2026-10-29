import {
  ContentPreviewPage,
  langFromSearch,
  previewMetadata,
} from "@/lib/content/preview-page";

export const dynamic = "force-dynamic";
export const metadata = previewMetadata("Certificate");

type Props = { searchParams: { lang?: string } };

export default function CertificatePreviewPage({ searchParams }: Props) {
  return (
    <ContentPreviewPage
      category="certificate"
      lang={langFromSearch(searchParams)}
    />
  );
}
