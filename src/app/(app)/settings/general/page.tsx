import type { Metadata } from "next";
import { GeneralTab } from "@/components/settings/general-tab";
import { getWorkspace } from "@/lib/api/services/settings";

export const metadata: Metadata = { title: "General · Settings" };

export default async function GeneralSettingsPage() {
  return <GeneralTab workspace={await getWorkspace()} />;
}
