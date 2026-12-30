import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CompareView } from "@/components/dashboard/custom/compare-view";
import { ApiError } from "@/lib/api/errors";
import { loadDashboardData } from "@/lib/api/services/dashboard-data";
import { getDashboards, getTelemetryFields } from "@/lib/api/services/dashboards";
import { getDevices } from "@/lib/api/services/devices";
import { getWorkspace } from "@/lib/api/services/settings";

export const metadata: Metadata = { title: "Compare Dashboards" };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Left side: `?device=` and `?range=`. Right side: `?device2=` and `?range2=`. */
export default async function ComparePage({ params, searchParams }: PageProps<"/dashboard/[id]/compare">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const [dashboards, fields, devices, workspace] = await Promise.all([getDashboards(), getTelemetryFields(), getDevices(), getWorkspace()]);
  const dashboard = dashboards.find((d) => d.id === id);
  if (!dashboard) notFound();

  const load = (deviceId?: string, range?: string) => loadDashboardData({ dashboard, devices: devices.items, fields, timezone: workspace.timezone, deviceId, range, filters: {} });
  const leftDevice = first(query.device) ?? devices.items[0]?.id;
  // Start with another device on the right, so there is something to compare.
  const rightDevice = first(query.device2) ?? devices.items.find((d) => d.id !== leftDevice)?.id ?? leftDevice;
  const [left, right] = await Promise.all([load(leftDevice, first(query.range)), load(rightDevice, first(query.range2))]).catch((e) => {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  });

  return <CompareView dashboard={dashboard} left={left} right={right} />;
}
