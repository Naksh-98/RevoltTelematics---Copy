"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { parseDbc } from "@/lib/dbc";
import type { DbcProfile } from "@/types/dbc";

/** Read-only view of the messages and signals parsed from a DBC file. */
export function DbcParsedModal({ profile, onClose }: { profile: DbcProfile; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const parsed = useMemo(() => parseDbc(profile.source), [profile]);

  const q = query.trim().toLowerCase();
  const messages = q
    ? parsed.messages.filter((m) => [m.id, m.name, m.transmitter, ...m.signals.map((s) => s.name)].some((v) => v.toLowerCase().includes(q)))
    : parsed.messages;

  return (
    <Modal open onClose={onClose} size="max-w-5xl" labelledBy="parsed-dbc-title">
      <div className="space-y-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 id="parsed-dbc-title" className="font-headline-sm text-headline-sm break-words text-on-surface">
              {profile.file}
            </h3>
            <p className="text-body-sm text-on-surface-variant">
              {parsed.messages.length} messages • {parsed.signalCount} signals parsed
              {parsed.skipped > 0 && ` • ${parsed.skipped} malformed lines skipped`}
              {profile.isSample && " • sample data"}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1 text-outline hover:bg-surface-container">
            <Icon name="close" className="text-[20px]" />
          </button>
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by CAN ID, message, or signal..."
          aria-label="Search parsed messages"
          className="h-9 w-full rounded-lg bg-surface-container-low px-3 text-body-sm placeholder:text-outline focus:ring-1 focus:ring-primary focus:outline-none"
        />

        {messages.length === 0 && <p className="py-8 text-center text-body-md text-on-surface-variant">No messages found.</p>}
        {messages.map((m) => (
          <section key={`${m.id}-${m.name}`} className="overflow-hidden rounded-xl border border-outline-variant/30">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 bg-surface-container-low px-4 py-2.5">
              <span className="font-metric-mono text-metric-mono font-semibold text-primary">{m.id}</span>
              <span className="font-title-md text-title-md text-on-surface">{m.name}</span>
              <span className="text-body-sm text-on-surface-variant">
                {m.dlc} bytes • {m.transmitter} • {m.signals.length} signals
              </span>
            </div>
            {m.signals.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-left text-body-sm">
                  <thead>
                    <tr className="font-label-sm text-label-sm text-outline uppercase">
                      {["Signal", "Start | Length", "Byte Order", "Type", "Factor, Offset", "Min / Max", "Unit"].map((h) => (
                        <th key={h} className="px-4 py-2">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-container font-metric-mono">
                    {m.signals.map((s) => (
                      <tr key={s.name}>
                        <td className="px-4 py-2 font-medium text-on-surface">
                          {s.name}
                          {s.mux && <span className="ml-1.5 rounded bg-surface-container px-1 text-[10px]">{s.mux}</span>}
                        </td>
                        <td className="px-4 py-2">
                          {s.startBit} | {s.length}
                        </td>
                        <td className="px-4 py-2">{s.byteOrder}</td>
                        <td className="px-4 py-2">{s.signed ? "signed" : "unsigned"}</td>
                        <td className="px-4 py-2">
                          {s.factor}, {s.offset}
                        </td>
                        <td className="px-4 py-2">
                          {s.min} / {s.max}
                        </td>
                        <td className="px-4 py-2">{s.unit || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}
      </div>
    </Modal>
  );
}
