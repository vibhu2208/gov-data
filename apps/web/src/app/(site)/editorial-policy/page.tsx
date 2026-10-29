import type { Metadata } from "next";
import { TrustPageView } from "@/components/TrustPageView";
import { getTrustPage } from "@/lib/trust";
import { absoluteUrl } from "@/lib/site";

const page = getTrustPage("editorial-policy")!;

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: absoluteUrl("/editorial-policy") },
};

export default function EditorialPolicyPage() {
  return <TrustPageView title={page.title} body={page.body} />;
}
