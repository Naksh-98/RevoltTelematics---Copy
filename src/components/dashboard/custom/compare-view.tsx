"use client";

import Link from "next/link";
import { secondaryButton } from "@/components/ui/form-styles";
import { Icon } from "@/components/ui/icon";
import { useQueryParams } from "@/hooks/use-query-params";
import type { CustomDashboard, DashboardData } from "@/types/dashboard";
import { RangeControl } from "../range-control";
import { DeviceSelect } from "./device-select";
import { PanelCard } from "./panel-card";

type Props = { dashboard: CustomDashboard; left: DashboardData; right: DashboardData };

/** The same dashboard twice, each side with its own device and time range. */
export function CompareView({ dashboard, left, right }: Props) {
  const { setParams } = useQueryParams();
  return (
    <div className="space-y-6 p-4 sm:p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-base font-bold tracking-tight text-slate-900 md:text-lg">Compare: {dashboard.name}</h1>
        <Link href={`/dashboard/${dashboard.id}${left.deviceId ? `?device=${encodeURIComponent(left.deviceId)}` : ""}`} className={`${secondaryButton} inline-flex items-center gap-1.5`}>
          <Icon name="arrow_back" className="text-[16px]" /> Back to Dashboard
        </Link>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {[
          { name: "Left", data: left, suffix: "" },
          { name: "Right", data: right, suffix: "2" },
        ].map(({ name, data, suffix }) => (
          <div key={name} role="group" aria-label={`${name} side`} className="min-w-0 space-y-6">
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
              {data.kind === "device" && <DeviceSelect devices={data.devices} deviceId={data.deviceId} param={`device${suffix}`} />}
              {!dashboard.lockRange && <RangeControl range={data.range} param={`range${suffix}`} custom={{ timezone: data.timezone, saved: dashboard.savedRanges }} />}
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {dashboard.panels.map((panel) => (
                <PanelCard key={panel.id} panel={panel} data={data} narrow onPickRange={dashboard.lockRange ? undefined : (range) => setParams({ [`range${suffix}`]: range })} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
