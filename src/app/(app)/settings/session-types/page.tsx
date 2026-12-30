import type { Metadata } from "next";
import { SessionTypesTab } from "@/components/settings/session-types-tab";
import { getSessionTypes } from "@/lib/api/services/settings";

export const metadata: Metadata = { title: "Session Types · Settings" };

export default async function SessionTypesPage() {
  return <SessionTypesTab sessionTypes={await getSessionTypes()} />;
}
