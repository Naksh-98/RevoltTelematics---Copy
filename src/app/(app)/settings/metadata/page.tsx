import type { Metadata } from "next";
import { MetadataTab } from "@/components/settings/metadata-tab";
import { getMetadataFields } from "@/lib/api/services/settings";

export const metadata: Metadata = { title: "Metadata · Settings" };

export default async function MetadataPage() {
  return <MetadataTab fields={await getMetadataFields()} />;
}
