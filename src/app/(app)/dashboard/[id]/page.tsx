import type { Metadata } from "next";
import { notFound, unstable_rethrow } from "next/navigation";
import { CustomDashboardView } from "@/components/dashboard/custom/custom-dashboard-view";
import { loadDashboardData } from "@/lib/api/services/dashboard-data";
import { getDashboards, getTelemetryFields } from "@/lib/api/services/dashboards";
import { getDevices } from "@/lib/api/services/devices";
import { getRoles, getWorkspace } from "@/lib/api/services/settings";
import { ApiError } from "@/lib/api/errors";
import { metadataLabel, readMetadata } from "@/lib/device-metadata";

export const metadata: Metadata = { title: "Custom Dashboard" };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Only the settings dialog needs roles, and not everyone may read them. */
const getRoleNames = () =>
  getRoles().catch((e) => {
    unstable_rethrow(e);
    return [];
  });

/** A dashboard built by users. `?device=`, `?range=` and `?meta.<key>=` choose what it shows. */
export default async function CustomDashboardPage({ params, searchParams }: PageProps<"/dashboard/[id]">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const [dashboards, fields, devices, workspace, roles] = await Promise.all([getDashboards(), getTelemetryFields(), getDevices(), getWorkspace(), getRoleNames()]);
  const dashboard = dashboards.find((d) => d.id === id);
  if (!dashboard) notFound();

  const metadataOf = devices.items.map(readMetadata);
  const filters = dashboard.filterBy.map((key) => ({
    key,
    label: metadataLabel(key),
    value: first(query[`meta.${key}`]) ?? "",
    options: [...new Set(metadataOf.map((m) => m[key]).filter(Boolean))].sort(),
  }));

  const data = await loadDashboardData({
    dashboard,
    devices: devices.items,
    fields,
    timezone: workspace.timezone,
    deviceId: first(query.device),
    range: first(query.range),
    filters: Object.fromEntries(filters.filter((f) => f.value).map((f) => [f.key, f.value])),
  }).catch((e) => {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  });

  return (
    <CustomDashboardView
      key={dashboard.id}
      dashboard={dashboard}
      dashboards={dashboards.map((d) => ({ id: d.id, name: d.name, kind: d.kind }))}
      roles={roles.map((r) => ({ id: r.id, name: r.name }))}
      filters={filters}
      data={data}
    />
  );
}
