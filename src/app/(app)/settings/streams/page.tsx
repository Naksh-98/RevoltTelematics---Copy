import type { Metadata } from "next";
import { StreamsTab } from "@/components/settings/streams-tab";
import { getStreams } from "@/lib/api/services/settings";

export const metadata: Metadata = { title: "Streams · Settings" };

export default async function StreamsPage() {
  return <StreamsTab streams={await getStreams()} />;
}
