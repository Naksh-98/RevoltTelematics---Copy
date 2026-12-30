import { Icon } from "@/components/ui/icon";
import { heartbeatFilters, sortOptions, statusFilters } from "@/lib/constants/devices";
import { ALL_HUBS, ALL_RELEASES, type DeviceFilterValues } from "@/lib/filter-devices";
import type { DeviceSummary } from "@/types/devices";

type Props = {
  value: DeviceFilterValues;
  summary: DeviceSummary;
  onChange: (patch: Partial<DeviceFilterValues>) => void;
  onReset: () => void;
};

export function DeviceFilters({ value, summary, onChange, onReset }: Props) {
  return (
    <div className="flex flex-col justify-between gap-3 rounded-2xl bg-surface-container-lowest p-4 shadow-sm 2xl:flex-row 2xl:items-center">
      <div className="flex flex-wrap items-center gap-2">
        {statusFilters.map((f) => (
          <button
            key={f.key}
            type="button"
            aria-pressed={value.status === f.key}
            onClick={() => onChange({ status: f.key })}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-label-md text-label-md transition-all ${
              value.status === f.key ? "bg-surface-container text-on-surface" : "text-on-surface-variant hover:bg-surface-container-low"
            }`}
          >
            {f.dot && <span className={`h-2 w-2 rounded-full ${f.dot}`} />}
            <span>{f.label}</span>
            <span className="font-metric-mono text-label-sm">{summary.statusCounts[f.key].toLocaleString("en-US")}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex min-w-[200px] flex-1 items-center">
          <Icon name="search" className="absolute left-3 text-[18px] text-outline" />
          <input
            type="text"
            value={value.query}
            onChange={(e) => onChange({ query: e.target.value })}
            placeholder="Filter by Node ID, VIN, IMEI, city..."
            className="h-8 w-full rounded-full bg-surface-container-low pr-3 pl-9 text-body-sm text-on-surface transition-all placeholder:text-outline focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>
        <FilterSelect label="Heartbeat" value={value.heartbeat} onChange={(heartbeat) => onChange({ heartbeat })} options={heartbeatFilters} />
        <FilterSelect label="Firmware" value={value.firmware} onChange={(firmware) => onChange({ firmware })} options={[ALL_RELEASES, ...summary.firmwareVersions]} />
        <FilterSelect label="Hub" value={value.dealer} onChange={(dealer) => onChange({ dealer })} options={[ALL_HUBS, ...summary.dealers]} />
        <FilterSelect label="Sort" value={value.sort} onChange={(sort) => onChange({ sort })} options={sortOptions} />
        <button type="button" onClick={onReset} title="Reset Filters" aria-label="Reset filters" className="rounded-full p-1.5 text-outline hover:bg-surface-container hover:text-on-surface">
          <Icon name="restart_alt" className="text-[18px]" />
        </button>
      </div>
    </div>
  );
}

function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <label className="flex h-8 items-center gap-1 rounded-full bg-surface-container-low px-3 text-body-sm">
      <span className="text-outline">{label}:</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="cursor-pointer bg-transparent font-medium text-on-surface focus:outline-none">
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}
