import type { Metadata } from "next";
import { TrustPageView } from "@/components/TrustPageView";
import { getTrustPage } from "@/lib/trust";
import { absoluteUrl } from "@/lib/site";

const page = getTrustPage("privacy")!;

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: absoluteUrl("/privacy") },
};

export default function PrivacyPage() {
  return <TrustPageView title={page.title} body={page.body} />;
}
