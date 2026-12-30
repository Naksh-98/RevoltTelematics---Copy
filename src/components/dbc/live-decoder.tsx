"use client";

import type { Ref } from "react";
import { Icon } from "@/components/ui/icon";
import { formatPhysical, physicalValue, type SignalDef } from "@/lib/can";
import { dlcOptions, signalColors } from "@/lib/constants/dbc";
import type { CanMessage } from "@/types/dbc";

export type DecodeResult =
  | { ok: true; message: CanMessage; bytes: number[]; crcOk: boolean; elapsedMs: number }
  | { ok: false; error: string };

type Props = {
  ref?: Ref<HTMLElement>;
  canId: string;
  payload: string;
  dlc: number;
  result: DecodeResult;
  flashing: boolean;
  onCanId: (v: string) => void;
  onPayload: (v: string) => void;
  onDlc: (v: number) => void;
  onRandomize: () => void;
  onInjectPeak: () => void;
  onDecode: () => void;
};

const valueTone = ["text-primary", "text-secondary", "text-tertiary", "text-error"];

function inRange(v: number, s: SignalDef) {
  return v >= s.min && v <= s.max;
}

export function LiveDecoder({ ref, canId, payload, dlc, result, flashing, onCanId, onPayload, onDlc, onRandomize, onInjectPeak, onDecode }: Props) {
  const inputCls =
    "h-10 w-full rounded-lg border border-outline-variant/40 bg-surface-container-lowest px-3 font-metric-mono text-body-md text-on-surface focus:border-primary focus:outline-none";

  return (
    <section ref={ref} className="scroll-mt-20 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-space-lg shadow-sm">
      <div className="mb-space-lg flex flex-wrap items-start justify-between gap-space-md">
        <div>
          <h2 className="flex items-center gap-2 font-headline-sm text-headline-sm text-on-surface">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-secondary" /> Interactive CAN Payload Stream Simulator
          </h2>
          <p className="text-body-sm text-on-surface-variant">Input hexadecimal CAN frame identifiers and raw payload bytes to verify DBC decoding against real-world bus captures.</p>
        </div>
        <span className="font-metric-mono text-[12px] text-on-surface-variant">Capture Buffer: 1,024 Frames</span>
      </div>

      <div className="grid grid-cols-1 gap-space-md lg:grid-cols-2">
        {/* Input */}
        <div className="flex flex-col gap-space-md rounded-xl bg-surface-container-low/60 p-space-lg">
          <div className="grid grid-cols-1 gap-space-md sm:grid-cols-3">
            <label className="flex flex-col gap-1">
              <span className="font-label-sm text-label-sm tracking-wide text-on-surface-variant uppercase">CAN ID (Hex)</span>
              <input value={canId} onChange={(e) => onCanId(e.target.value)} className={inputCls} spellCheck={false} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label-sm text-label-sm tracking-wide text-on-surface-variant uppercase">DLC (Data Length)</span>
              <select value={dlc} onChange={(e) => onDlc(Number(e.target.value))} className={inputCls}>
                {dlcOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label-sm text-label-sm tracking-wide text-on-surface-variant uppercase">Timestamp (ms)</span>
              <input readOnly value={result.ok ? `+${result.elapsedMs.toFixed(3)} ms` : "+0.000 ms"} className={`${inputCls} text-outline`} />
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="font-label-sm text-label-sm tracking-wide text-on-surface-variant uppercase">Raw Data Payload (Hex Bytes: B0 B1 B2 B3 B4 B5 B6 B7)</span>
            <input
              value={payload}
              onChange={(e) => onPayload(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onDecode()}
              spellCheck={false}
              className={`${inputCls} text-title-md tracking-wider text-primary`}
            />
          </label>
          <div className="flex flex-wrap items-center gap-space-sm">
            <button type="button" onClick={onRandomize} className="rounded-lg bg-surface-container px-3.5 py-2 font-label-md text-label-md text-on-surface hover:bg-surface-container-high">
              Randomize Raw Bus Data
            </button>
            <button type="button" onClick={onInjectPeak} className="rounded-lg bg-surface-container px-3.5 py-2 font-label-md text-label-md text-on-surface hover:bg-surface-container-high">
              Inject Peak Load
            </button>
            <button type="button" onClick={onDecode} className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 font-label-md text-label-md text-on-primary shadow-sm hover:bg-primary-container sm:ml-auto">
              <Icon name="bolt" className="text-[17px]" /> Execute Decode
            </button>
          </div>
        </div>

        {/* Output */}
        <div className="flex flex-col gap-space-md rounded-xl bg-surface-container-low/60 p-space-lg">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label-sm text-label-sm tracking-wide text-on-surface-variant uppercase">Real-Time Signal Extraction Output</span>
            {result.ok ? (
              <span className={`rounded-full px-2.5 py-0.5 font-label-sm text-label-sm ${result.crcOk ? "bg-secondary-container/70 text-on-secondary-container" : "bg-error-container text-on-error-container"}`}>
                {result.crcOk ? "Validated CRC8 Passed" : "CRC8 Mismatch"}
              </span>
            ) : (
              <span className="rounded-full bg-error-container px-2.5 py-0.5 font-label-sm text-label-sm text-on-error-container">Decode Error</span>
            )}
          </div>

          {result.ok ? (
            <div className={`grid grid-cols-2 gap-space-sm transition-opacity duration-150 ${flashing ? "opacity-60" : "opacity-100"}`}>
              {result.message.signals.map((s, i) => {
                const v = physicalValue(result.bytes, s);
                const ok = inRange(v, s);
                return (
                  <div key={s.name} className="rounded-lg border border-outline-variant/30 bg-surface-container-lowest p-space-md">
                    <p className="truncate font-metric-mono text-[11px] text-on-surface-variant">{s.name}</p>
                    <p className={`font-metric-mono text-[26px] leading-tight font-bold ${valueTone[i] ?? "text-on-surface"}`}>
                      {formatPhysical(v, s)} <span className="text-title-md font-normal text-on-surface-variant">{s.unit}</span>
                    </p>
                    <p className={`font-metric-mono text-[11px] ${ok ? signalColors[i].text : "text-error"}`}>{ok ? s.note : "Out of Range"}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-error/40 bg-error-container/20 p-space-lg text-center text-body-md text-on-error-container">
              {result.error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 font-metric-mono text-[11px]">
            <span className="text-on-surface-variant">Parser Engine: client-side decoder ({result.ok ? `${result.elapsedMs.toFixed(3)}ms` : "—"} decode)</span>
            <span className="text-secondary">SocketCAN Connected</span>
          </div>
        </div>
      </div>
    </section>
  );
}
