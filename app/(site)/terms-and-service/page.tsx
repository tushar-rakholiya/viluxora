import type { Metadata } from "next";
import { StorefrontLegalPage, storefrontLegalMetadata } from "@/components/legal/StorefrontLegalPage";
import { resolveLegalPage } from "@/lib/site-legal-pages";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  const doc = await resolveLegalPage("terms-and-service");
  return storefrontLegalMetadata(doc.title);
}

export default async function TermsAndServicePage() {
  const doc = await resolveLegalPage("terms-and-service");
  return <StorefrontLegalPage title={doc.title} content={doc.content} />;
}
