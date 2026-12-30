import type { Metadata } from "next";
import { DbcView } from "@/components/dbc/dbc-view";
import { getCanMessages, getDbcFiles, getDbcStats } from "@/lib/api/services/dbc";

export const metadata: Metadata = { title: "CAN DBC Parser" };

export default async function DbcParserPage() {
  const [files, stats, messages] = await Promise.all([getDbcFiles(), getDbcStats(), getCanMessages()]);
  if (messages.items.length === 0) return <p className="p-8 text-body-md text-on-surface-variant">No CAN messages are available yet.</p>;
  return <DbcView files={files} stats={stats} messages={messages} />;
}
