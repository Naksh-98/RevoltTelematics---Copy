"use client";

import { useToast } from "@/components/ui/toast";
import type { Diagnostics } from "@/types/dashboard";

export function DiagnosticsCard({ diagnostics }: { diagnostics: Diagnostics }) {
  const toast = useToast();

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Diagnostics, DTCs &amp; Fault History</h2>
          <p className="mt-0.5 text-xs text-slate-500">UDS Service 0x19 active trouble codes</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
          {diagnostics.activeDtcs} Active DTCs
        </span>
      </div>
      <div className="space-y-2.5">
        {diagnostics.items.map((d) => {
          const cleared = d.status === "Cleared";
          return (
            <div
              key={d.code}
              className={`flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 ${cleared ? "opacity-60" : ""}`}
            >
              <div>
                <p className={`font-mono text-xs ${cleared ? "font-medium text-slate-600" : "font-bold text-slate-800"}`}>{d.code}</p>
                <p className={`text-[11px] ${cleared ? "text-slate-400" : "text-slate-500"}`}>{d.description}</p>
              </div>
              <span
                className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                  cleared ? "bg-slate-200 text-slate-600" : "bg-emerald-100/70 text-emerald-700"
                }`}
              >
                {d.status}
              </span>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
        <span className="text-slate-500">
          MIL Lamp: <strong className="text-slate-700">{diagnostics.milLamp}</strong>
        </span>
        <button type="button" onClick={() => toast("DTC report exported (UDS 0x19 snapshot)", "download")} className="font-medium text-sky-600 hover:text-sky-700">
          Export DTC Report
        </button>
      </div>
    </div>
  );
}
