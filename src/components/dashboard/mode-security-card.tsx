import { Fragment } from "react";
import { Icon } from "@/components/ui/icon";
import type { ModeSecurity } from "@/types/dashboard";
import { statTextTone } from "./tones";

export function ModeSecurityCard({ modeSecurity }: { modeSecurity: ModeSecurity }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Mode Shifts &amp; Immobiliser Security</h2>
          <p className="mt-0.5 text-xs text-slate-500">Ride mode transitions and electronic perimeter defenses</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
          <Icon name="verified_user" className="text-[13px]" /> {modeSecurity.immobiliser}
        </span>
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 p-2.5 font-mono text-xs">
        {modeSecurity.modes.map((m, i) => (
          <Fragment key={m.name}>
            {i > 0 && <span className="text-slate-400">→</span>}
            <span
              className={`rounded-md border px-2 py-1 ${
                m.active ? "border-sky-200 bg-sky-50 font-bold text-sky-700 shadow-2xs" : "border-slate-200 bg-white text-slate-600"
              }`}
            >
              {m.name} ({m.note})
            </span>
          </Fragment>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
        {modeSecurity.lines.map((l) => (
          <div key={l.label} className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 p-2.5">
            <span className="text-slate-500">{l.label}</span>
            <span className={`font-mono font-semibold ${statTextTone[l.tone]}`}>{l.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
