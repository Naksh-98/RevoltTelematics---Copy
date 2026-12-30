import type { Metadata } from "next";
import { DevicesView } from "@/components/devices/devices-view";
import { getDevices, getDeviceSummary } from "@/lib/api/services/devices";

export const metadata: Metadata = { title: "Device Fleet Management" };

export default async function DevicesPage() {
  const [list, summary] = await Promise.all([getDevices(), getDeviceSummary()]);
  return <DevicesView list={list} summary={summary} />;
}
