import type { Metadata } from "next";
import { ActionsView } from "@/components/actions/actions-view";
import { getActions, getFirmware } from "@/lib/api/services/actions";

export const metadata: Metadata = { title: "Actions & Inventory" };

export default async function ActionsPage() {
  const [overview, firmware] = await Promise.all([getActions(), getFirmware()]);
  return <ActionsView overview={overview} firmware={firmware} />;
}
