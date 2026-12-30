import type { FirmwareEntry } from "@/types/dashboard";

export function FirmwareManifestCard({ firmware }: { firmware: FirmwareEntry[] }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Firmware Manifest &amp; Hardware Serials</h2>
          <p className="mt-0.5 text-xs text-slate-500">ECU versions &amp; hardware validation IDs</p>
        </div>
        <span className="shrink-0 font-mono text-xs text-slate-400">OTA Synced</span>
      </div>
      <dl className="divide-y divide-slate-100 font-mono text-xs">
        {firmware.map((f) => (
          <div key={f.label} className="flex items-center justify-between gap-3 py-1.5">
            <dt className="text-slate-500">{f.label}</dt>
            <dd className={`font-semibold ${f.serial ? "text-sky-700" : "text-slate-800"}`}>{f.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
