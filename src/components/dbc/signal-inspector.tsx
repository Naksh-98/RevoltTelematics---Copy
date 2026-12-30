"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { formatPhysical, physicalValue, rawHex, type Endianness } from "@/lib/can";
import { signalColors } from "@/lib/constants/dbc";
import type { CanMessage } from "@/types/dbc";

type EndianFilter = "All" | Endianness;

type Props = {
  messages: CanMessage[];
  hiddenCount: number;
  activeDbcLabel: string;
  message: CanMessage;
  onSelectMessage: (m: CanMessage) => void;
  onInject: (m: CanMessage) => void;
  onBookmark: (m: CanMessage) => void;
  onAddSignal: () => void;
  onMoreMessages: () => void;
};

export function SignalInspector({ messages, hiddenCount, activeDbcLabel, message, onSelectMessage, onInject, onBookmark, onAddSignal, onMoreMessages }: Props) {
  const [endian, setEndian] = useState<EndianFilter>("All");
  const [msgQuery, setMsgQuery] = useState("");

  const visible = useMemo(() => {
    const q = msgQuery.trim().toLowerCase();
    return q ? messages.filter((m) => m.id.toLowerCase().includes(q) || m.name.toLowerCase().includes(q)) : messages;
  }, [messages, msgQuery]);

  const signals = message.signals.filter((s) => endian === "All" || s.endianness === endian);

  // Which signal owns each bit (index into message.signals), for the 64-bit grid.
  const bitOwner = useMemo(() => {
    const owner = new Array<number>(64).fill(-1);
    message.signals.forEach((s, idx) => {
      for (let b = s.startBit; b < s.startBit + s.length; b++) owner[b] = idx;
    });
    return owner;
  }, [message]);

  const usedBytes = new Set(bitOwner.map((o, bit) => (o >= 0 ? Math.floor(bit / 8) : -1)));

  return (
    <section className="flex flex-col gap-space-md">
      <div className="flex flex-wrap items-center justify-between gap-space-md">
        <div className="flex items-start gap-2">
          <Icon name="troubleshoot" className="mt-0.5 text-[22px] text-primary" />
          <div>
            <h2 className="font-headline-sm text-headline-sm text-on-surface">Interactive CAN Message &amp; Signal Inspector</h2>
            <p className="text-body-sm text-on-surface-variant">
              Active DBC: <strong className="font-metric-mono font-medium text-primary">{activeDbcLabel}</strong>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-body-sm text-on-surface-variant">
          Endian Filter:
          <div className="flex rounded-lg bg-surface-container-low p-0.5">
            {(["All", "Intel (LE)", "Motorola (BE)"] as const).map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setEndian(e)}
                className={`rounded-md px-3 py-1 font-label-md text-label-md transition-colors ${endian === e ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface-variant hover:text-on-surface"}`}
              >
                {e}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-space-md xl:grid-cols-12">
        {/* Message list */}
        <div className="flex flex-col overflow-hidden rounded-xl border border-outline-variant/30 bg-surface-container-lowest shadow-sm xl:col-span-4">
          <div className="flex items-center gap-2 border-b border-outline-variant/30 p-space-md">
            <span className="font-label-sm text-label-sm tracking-wider text-on-surface-variant uppercase">CAN Frames</span>
            <span className="rounded-full bg-surface-container px-2 py-0.5 font-metric-mono text-[10px] text-on-surface-variant">{visible.length} Shown</span>
            <div className="relative ml-auto">
              <Icon name="search" className="absolute top-1.5 left-2 text-[15px] text-outline" />
              <input
                type="text"
                value={msgQuery}
                onChange={(e) => setMsgQuery(e.target.value)}
                placeholder="Filter CAN ID / Name..."
                className="h-7 w-44 rounded-md border border-outline-variant/40 bg-surface-container-low/60 pr-2 pl-7 text-body-sm placeholder:text-outline focus:border-primary focus:outline-none"
              />
            </div>
          </div>
          <div className="flex flex-col">
            {visible.map((m) => {
              const active = m.id === message.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectMessage(m)}
                  className={`flex flex-col gap-0.5 border-b border-surface-container-low px-space-lg py-3 text-left transition-colors ${
                    active ? "border-l-4 border-l-primary bg-surface-container-high/80" : "border-l-4 border-l-transparent hover:bg-surface-container-low"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-metric-mono text-metric-mono ${active ? "text-primary" : "text-on-surface-variant"}`}>{m.id}</span>
                    <span className="rounded bg-surface-container-lowest px-1.5 py-0.5 font-metric-mono text-[11px] text-on-surface-variant">{m.cycle}</span>
                  </div>
                  <span className="font-title-md text-title-md text-on-surface">{m.name}</span>
                  <div className="flex items-center justify-between gap-2 text-body-sm">
                    <span className="text-on-surface-variant">{m.dlc} Bytes (DLC {m.dlc})</span>
                    <span className={active ? "text-secondary" : "text-on-surface-variant"}>{active ? `${m.signals.length} Decoded Signals` : m.summary}</span>
                  </div>
                </button>
              );
            })}
            {visible.length === 0 && <div className="p-space-lg text-center text-body-sm text-on-surface-variant">No frames match.</div>}
          </div>
          <button type="button" onClick={onMoreMessages} className="mt-auto bg-surface-container-low/60 py-3 font-label-md text-label-md text-primary hover:bg-surface-container-low">
            + View {hiddenCount} More CAN Messages
          </button>
        </div>

        {/* Detail */}
        <div className="flex flex-col gap-space-md xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-space-md rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-space-lg shadow-sm">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-primary-fixed px-2 py-0.5 font-metric-mono text-metric-mono text-primary">{message.id}</span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">{message.name}</h3>
                <span className="rounded-full bg-secondary-container/50 px-2.5 py-0.5 font-label-sm text-label-sm text-on-secondary-container">{message.standard}</span>
              </div>
              <p className="mt-1 text-body-sm text-on-surface-variant">
                Transmitter: <span className="font-metric-mono text-on-surface">{message.transmitter}</span> • Cycle:{" "}
                <span className="font-metric-mono text-on-surface">{message.cycle}</span> • Length: {message.dlc} Bytes ({message.dlc * 8} bits)
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onInject(message)}
                className="flex items-center gap-1.5 rounded-lg bg-secondary-container/70 px-3.5 py-2 font-label-md text-label-md text-on-secondary-container hover:bg-secondary-container"
              >
                <Icon name="sensors" className="text-[17px]" /> Inject CAN Payload
              </button>
              <button type="button" onClick={() => onBookmark(message)} title="Save signal definitions" className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container">
                <Icon name="bookmark" className="text-[20px]" />
              </button>
            </div>
          </div>

          {/* 64-bit layout */}
          <div className="rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-space-lg shadow-sm">
            <div className="mb-space-md flex flex-wrap items-start justify-between gap-space-md">
              <div>
                <p className="font-label-md text-label-md tracking-wide text-on-surface-variant uppercase">64-Bit CAN Frame Layout</p>
                <p className="text-body-sm text-on-surface-variant">Hover bit cells to trace byte positions and signal boundaries</p>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                {message.signals.map((s, i) => (
                  <span key={s.name} className="flex items-center gap-1.5 text-body-sm text-on-surface">
                    <span className={`h-3 w-3 rounded-sm border ${signalColors[i].swatch}`} /> {s.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <div className="grid min-w-[660px] grid-cols-[96px_repeat(8,minmax(0,1fr))] gap-1 rounded-lg bg-surface-container-low/60 p-2 font-metric-mono text-[11px]">
                <span className="px-1 py-1 text-on-surface-variant">BYTE</span>
                {Array.from({ length: 8 }, (_, c) => (
                  <span key={c} className="py-1 text-center text-on-surface-variant">
                    Bit {7 - c}
                  </span>
                ))}
                {Array.from({ length: 8 }, (_, byte) => {
                  const label = (
                    <span key={`l${byte}`} className="px-1 py-1.5 whitespace-nowrap text-on-surface">
                      B{byte} [{byte * 8}-{byte * 8 + 7}]
                    </span>
                  );
                  if (byte === 7) {
                    return [label, <span key="crc" className="col-span-8 rounded bg-primary-fixed/50 py-1.5 text-center text-primary">CRC8 Checksum &amp; Rolling Alive Counter (J1850)</span>];
                  }
                  if (!usedBytes.has(byte)) {
                    return [label, <span key={`r${byte}`} className="col-span-8 rounded bg-surface-container py-1.5 text-center text-on-surface-variant">Reserved Padding (Zeroed / 8 bits)</span>];
                  }
                  return [
                    label,
                    ...Array.from({ length: 8 }, (_, c) => {
                      const bit = byte * 8 + (7 - c);
                      const owner = bitOwner[bit];
                      return (
                        <span
                          key={bit}
                          title={owner >= 0 ? `Bit ${bit} · ${message.signals[owner].name}` : `Bit ${bit} · unused`}
                          className={`rounded py-1.5 text-center transition-transform hover:scale-105 hover:ring-2 hover:ring-primary/40 ${owner >= 0 ? signalColors[owner].cell : "bg-surface-container text-outline"}`}
                        >
                          {bit}
                        </span>
                      );
                    }),
                  ];
                })}
              </div>
            </div>
          </div>

          {/* Signal table */}
          <div className="rounded-xl border border-outline-variant/30 bg-surface-container-lowest shadow-sm">
            <div className="flex items-center justify-between p-space-lg">
              <div>
                <p className="font-label-md text-label-md tracking-wide text-on-surface-variant uppercase">Decoded Signal Definitions</p>
                <h4 className="font-headline-sm text-headline-sm text-on-surface">Physical Signals in {message.id}</h4>
              </div>
              <button type="button" onClick={onAddSignal} className="flex items-center gap-1 rounded-lg bg-surface-container px-3 py-1.5 font-label-md text-label-md text-on-surface hover:bg-surface-container-high">
                <Icon name="add" className="text-[16px]" /> Add Signal
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] border-collapse text-left [&_td]:whitespace-nowrap">
                <thead>
                  <tr className="bg-surface-container-low font-label-sm text-label-sm tracking-wider text-on-surface-variant uppercase">
                    <th className="px-space-lg py-3">Signal Name</th>
                    <th className="px-3 py-3">Bit Range</th>
                    <th className="px-3 py-3">Endianness</th>
                    <th className="px-3 py-3">Type</th>
                    <th className="px-3 py-3">Factor &amp; Offset</th>
                    <th className="px-3 py-3">Min / Max</th>
                    <th className="px-3 py-3 text-right">Live Decoded Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-low">
                  {signals.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-3 py-6 text-center text-body-sm text-on-surface-variant">
                        No {endian} signals in this message.
                      </td>
                    </tr>
                  )}
                  {signals.map((s) => {
                    const idx = message.signals.indexOf(s);
                    const color = signalColors[idx];
                    const v = physicalValue(message.sample, s);
                    return (
                      <tr key={s.name} className="hover:bg-surface-container-low/50">
                        <td className="px-space-lg py-3">
                          <div className="flex items-start gap-2">
                            <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${color.dot}`} />
                            <div>
                              <div className={`font-metric-mono text-metric-mono font-semibold ${color.text}`}>{s.name}</div>
                              <div className="text-body-sm whitespace-normal text-on-surface-variant">{s.description}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 font-metric-mono text-[12px] text-on-surface">
                          {s.startBit} | {s.length}-bit
                        </td>
                        <td className="px-3 py-3">
                          <span className="rounded bg-surface-container px-2 py-0.5 text-body-sm text-on-surface">{s.endianness}</span>
                        </td>
                        <td className="px-3 py-3 font-metric-mono text-[12px] text-on-surface">
                          {s.signed ? "int" : "uint"}
                          {s.length}
                        </td>
                        <td className="px-3 py-3 font-metric-mono text-[12px] text-on-surface-variant">
                          {s.factor}, {s.offset.toFixed(1)}
                        </td>
                        <td className="px-3 py-3 font-metric-mono text-[12px] text-on-surface-variant">
                          {s.min} – {s.max} {s.unit}
                        </td>
                        <td className="px-3 py-3 text-right">
                          <span className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-metric-mono text-[12px] ${color.cell}`}>
                            {rawHex(message.sample, s)} <Icon name="arrow_forward" className="text-[13px]" /> {formatPhysical(v, s)} {s.unit}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
