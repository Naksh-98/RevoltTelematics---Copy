import type { Metadata } from "next";
import { RolesTab } from "@/components/settings/roles-tab";
import { getRoles } from "@/lib/api/services/settings";

export const metadata: Metadata = { title: "Roles · Settings" };

export default async function RolesPage() {
  return <RolesTab roles={await getRoles()} />;
}
