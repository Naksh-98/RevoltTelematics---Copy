import type { Metadata } from "next";
import { notFound, unstable_rethrow } from "next/navigation";
import { CanFrameLog } from "@/components/dashboard/can-frame-log";
import { CellVoltageCard } from "@/components/dashboard/cell-voltage-card";
import { DashboardSwitcher } from "@/components/dashboard/dashboard-switcher";
import { DeviceControlBar } from "@/components/dashboard/device-control-bar";
import { DiagnosticsCard } from "@/components/dashboard/diagnostics-card";
import { FirmwareManifestCard } from "@/components/dashboard/firmware-manifest-card";
import { KpiCards } from "@/components/dashboard/kpi-cards";
import { ModeSecurityCard } from "@/components/dashboard/mode-security-card";
import { PeripheralMatrix } from "@/components/dashboard/peripheral-matrix";
import { RouteCard } from "@/components/dashboard/route-card";
import { SocSpeedChart } from "@/components/dashboard/soc-speed-chart";
import { ThermalChart } from "@/components/dashboard/thermal-chart";
import { ApiError } from "@/lib/api/errors";
import { getDashboards } from "@/lib/api/services/dashboards";
import { getDevices, getTelemetry } from "@/lib/api/services/devices";
import { defaultTimeRange, timeRanges } from "@/lib/constants/dashboard";

export const metadata: Metadata = { title: "Fleet Diagnostics" };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** The default dashboard must still open when the custom ones cannot be loaded. */
const getDashboardNames = () =>
  getDashboards().catch((e) => {
    unstable_rethrow(e);
    return [];
  });

/** `?device=<id>&range=<1h|6h|24h|7d>`; without a device, the first one in the fleet is shown. */
export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const params = await searchParams;
  const range = timeRanges.find((r) => r === first(params.range)) ?? defaultTimeRange;
  const deviceId = first(params.device) ?? (await getDevices()).items[0]?.id;
  if (!deviceId) return <p className="p-8 text-body-md text-on-surface-variant">No devices yet. Add one on the Devices page.</p>;

  const [t, dashboards] = await Promise.all([
    getTelemetry(deviceId, range).catch((e) => {
      if (e instanceof ApiError && e.status === 404) notFound();
      throw e;
    }),
    getDashboardNames(),
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 md:p-8">
      <DashboardSwitcher dashboards={dashboards} deviceId={deviceId} />
      <DeviceControlBar vehicle={t.vehicle} range={range} />
      <KpiCards kpis={t.kpis} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <RouteCard route={t.route} />
          <ThermalChart thermal={t.thermal} />
          <CellVoltageCard cells={t.cells} />
          <SocSpeedChart socSpeed={t.socSpeed} />
        </div>
        <div className="space-y-6 lg:col-span-5">
          <PeripheralMatrix peripherals={t.peripherals} controller={t.controller} />
          <ModeSecurityCard modeSecurity={t.modeSecurity} />
          <DiagnosticsCard diagnostics={t.diagnostics} />
          <FirmwareManifestCard firmware={t.firmware} />
          <CanFrameLog can={t.can} />
        </div>
      </div>
    </div>
  );
}
