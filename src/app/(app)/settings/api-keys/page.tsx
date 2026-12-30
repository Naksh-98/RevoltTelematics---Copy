import type { Metadata } from "next";
import { ApiKeysTab } from "@/components/settings/api-keys-tab";
import { getApiKeys } from "@/lib/api/services/settings";
import { relativeTime } from "@/lib/relative-time";

export const metadata: Metadata = { title: "API Keys · Settings" };

export default async function ApiKeysPage() {
  const keys = await getApiKeys();
  return <ApiKeysTab keys={keys.map((k) => ({ ...k, lastUsed: k.lastUsedAt ? relativeTime(k.lastUsedAt) : "Never" }))} />;
}
