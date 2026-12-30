"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import type { CanFrame, VehicleTelemetry } from "@/types/dashboard";

const payloadTone: Record<CanFrame["tone"], string> = {
  emerald: "text-emerald-400",
  amber: "text-amber-400",
  plain: "text-slate-300",
};

export function CanFrameLog({ can }: { can: VehicleTelemetry["can"] }) {
  const toast = useToast();
  // While paused, keep showing the frames from the moment of the pause.
  const [paused, setPaused] = useState<CanFrame[] | null>(null);
  const running = paused === null;
  const frames = paused ?? can.frames;

  const downloadCsv = () => {
    const rows = ["id,time,payload,crc", ...frames.map((f) => `${f.id},${f.time},${f.payload},${f.crc}`)];
    const url = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "can-frame-log.csv" });
    a.click();
    URL.revokeObjectURL(url);
    toast("CAN frame buffer exported as CSV", "download");
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon name="terminal" className="text-[18px] text-slate-700" />
          <h2 className="text-sm font-bold text-slate-900">Live CAN 2.0B Bus Stream Capture</h2>
        </div>
        <button
          type="button"
          onClick={() => setPaused(running ? can.frames : null)}
          className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
            running ? "bg-slate-100 text-slate-700 hover:bg-slate-200" : "bg-sky-50 text-sky-700 hover:bg-sky-100"
          }`}
        >
          {running ? "Pause Buffer" : "Resume Buffer"}
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl bg-slate-900 p-3.5 font-mono text-[11px] text-slate-300">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-800 text-[10px] text-slate-500 uppercase">
              <th className="py-1 pr-3 font-medium">CAN ID</th>
              <th className="py-1 pr-3 font-medium">Time</th>
              <th className="py-1 pr-3 font-medium">Payload (B0..B7 Hex)</th>
              <th className="py-1 text-right font-medium">CRC</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {frames.map((f) => (
              <tr key={f.id}>
                <td className="py-1.5 pr-3 font-bold text-sky-400">{f.id}</td>
                <td className="py-1.5 pr-3 text-slate-400">{f.time.toFixed(2)}</td>
                <td className={`py-1.5 pr-3 whitespace-nowrap ${payloadTone[f.tone]}`}>{f.payload}</td>
                <td className="py-1.5 text-right text-slate-400">{f.crc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center justify-between font-mono text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className={`h-1.5 w-1.5 rounded-full ${running ? "animate-pulse bg-emerald-500" : "bg-slate-400"}`} />
          {running ? `${can.framesPerSecond} frames/sec • Bus Load ${can.busLoadPct}%` : "Buffer paused"}
        </span>
        <button type="button" onClick={downloadCsv} className="font-sans text-xs font-medium text-sky-600 hover:text-sky-700">
          Download .csv
        </button>
      </div>
    </div>
  );
}
