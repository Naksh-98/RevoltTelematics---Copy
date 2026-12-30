import { Icon } from "@/components/ui/icon";
import type { KpiCard } from "@/types/dashboard";
import { badgeTone, barTone, iconTone } from "./tones";

export function KpiCards({ kpis }: { kpis: KpiCard[] }) {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
      {kpis.map((k) => (
        <div
          key={k.label}
          className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition-all hover:border-slate-300"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">{k.label}</span>
              <Icon name={k.icon} className={`text-[18px] ${iconTone[k.iconTone]}`} />
            </div>
            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
              <div className="whitespace-nowrap">
                <span className="text-2xl font-bold tracking-tight text-slate-900">{k.value}</span>
                {k.unit && (
                  <span className={k.unitStyle === "mono" ? "ml-1 font-mono text-[11px] text-slate-500" : "ml-0.5 text-xs font-medium text-slate-500"}>
                    {k.unit}
                  </span>
                )}
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold ${badgeTone[k.badgeTone]} ${
                  k.badgeMono ? "font-mono" : ""
                }`}
              >
                {k.badgePulse && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-500" />}
                {k.badge}
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className={`h-full rounded-full transition-all duration-500 ${barTone[k.barTone]}`} style={{ width: `${k.progress}%` }} />
            </div>
          </div>
          <div className="mt-3 flex flex-col gap-1 border-t border-slate-100 pt-2 font-mono text-[10px] text-slate-500">
            {k.footer.map((row) => (
              <div key={row[0]} className="flex flex-wrap justify-between gap-x-2">
                {row.map((cell) => (
                  <span key={cell}>{cell}</span>
                ))}
              </div>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
