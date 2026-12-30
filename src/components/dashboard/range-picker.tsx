"use client";

import { useState, type FormEvent } from "react";
import { field, fieldLabel, primaryButton, secondaryButton } from "@/components/ui/form-styles";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { fromWallClock, parseRange, rangeLabel, toWallClock } from "@/lib/time-range";
import type { SavedRange } from "@/types/dashboard";

type Props = {
  range: string;
  timezone: string;
  saved: SavedRange[];
  /** Left out for people who cannot change the dashboard. */
  onSave?: (saved: SavedRange[]) => Promise<void>;
  onPick: (range: string) => void;
  onClose: () => void;
};

const agoOptions = ["15m", "30m", "45m", "1h", "2h", "3h", "6h", "12h", "24h", "48h", "3d", "7d", "14d", "30d", "90d"];

export function RangePicker({ range, timezone, saved, onSave, onPick, onClose }: Props) {
  // Read once, when the dialog opens.
  const [initial] = useState(() => {
    const now = Date.now();
    return { now, ...(parseRange(range, now) ?? { from: now - 3_600_000, to: now }) };
  });
  const [mode, setMode] = useState<"dates" | "ago">("dates");
  const [from, setFrom] = useState(() => toWallClock(initial.from, timezone));
  const [to, setTo] = useState(() => toWallClock(initial.to, timezone));
  const [fromAgo, setFromAgo] = useState("45m");
  const [toAgo, setToAgo] = useState("");
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);

  // "now" can have moved on a little since the dialog opened.
  const latest = initial.now + 60_000;
  const chosen = mode === "dates" ? (from && to ? `${fromWallClock(from, timezone)}-${fromWallClock(to, timezone)}` : "") : toAgo ? `${fromAgo}-${toAgo}` : fromAgo;
  const valid = parseRange(chosen, latest) !== null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    if (onSave && label.trim()) {
      setBusy(true);
      await onSave([...saved.filter((s) => s.label !== label.trim()), { label: label.trim(), range: chosen }]);
      setBusy(false);
    }
    onPick(chosen);
  };

  const tab = (value: typeof mode, text: string) => (
    <button type="button" aria-pressed={mode === value} onClick={() => setMode(value)} className={`flex-1 rounded-lg px-3 py-1.5 ${mode === value ? "bg-white font-semibold text-sky-700 shadow-2xs" : "text-slate-600"}`}>
      {text}
    </button>
  );

  return (
    <Modal open onClose={onClose} size="max-w-lg" labelledBy="range-title">
      <form onSubmit={submit} className="space-y-4 p-6">
        <div>
          <h2 id="range-title" className="text-sm font-bold text-slate-900">
            Custom Time Range
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">Times are in {timezone}.</p>
        </div>

        {saved.length > 0 && (
          <div>
            <p className={fieldLabel}>Saved</p>
            <ul className="flex flex-wrap gap-2">
              {saved.map((s) => (
                <li key={s.label} className="flex max-w-full items-center rounded-lg border border-slate-200 bg-slate-50 text-xs">
                  <button type="button" title={rangeLabel(s.range, timezone)} onClick={() => onPick(s.range)} className="truncate px-2.5 py-1.5 font-medium text-slate-700 hover:text-sky-700">
                    {s.label}
                  </button>
                  {onSave && (
                    <button type="button" aria-label={`Remove ${s.label}`} onClick={() => onSave(saved.filter((x) => x !== s))} className="flex p-1.5 text-slate-500 hover:text-rose-600">
                      <Icon name="close" className="text-[14px]" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-medium">
          {tab("dates", "Dates")}
          {tab("ago", "Time Ago")}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {mode === "dates" ? (
            <>
              <label className={fieldLabel}>
                From
                <input type="datetime-local" required value={from} max={toWallClock(latest, timezone)} onChange={(e) => setFrom(e.target.value)} className={`mt-1.5 font-normal ${field}`} />
              </label>
              <label className={fieldLabel}>
                To
                <input type="datetime-local" required value={to} max={toWallClock(latest, timezone)} onChange={(e) => setTo(e.target.value)} className={`mt-1.5 font-normal ${field}`} />
              </label>
            </>
          ) : (
            <>
              <label className={fieldLabel}>
                From
                <select value={fromAgo} onChange={(e) => setFromAgo(e.target.value)} className={`mt-1.5 font-normal ${field}`}>
                  {agoOptions.map((a) => (
                    <option key={a} value={a}>
                      {a} ago
                    </option>
                  ))}
                </select>
              </label>
              <label className={fieldLabel}>
                To
                <select value={toAgo} onChange={(e) => setToAgo(e.target.value)} className={`mt-1.5 font-normal ${field}`}>
                  <option value="">now</option>
                  {agoOptions.map((a) => (
                    <option key={a} value={a}>
                      {a} ago
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}
        </div>
        {onSave && (
          <label className={fieldLabel}>
            Save As <span className="font-normal text-slate-500">(Optional)</span>
            <input value={label} onChange={(e) => setLabel(e.target.value)} maxLength={40} placeholder="e.g. Morning shift" className={`mt-1.5 font-normal ${field}`} />
          </label>
        )}
        <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
          {!valid && <p className="mr-auto text-xs text-slate-500">The start must be before the end, at most a year apart.</p>}
          <button type="button" onClick={onClose} className={secondaryButton}>
            Cancel
          </button>
          <button type="submit" disabled={!valid || busy} className={primaryButton}>
            Apply
          </button>
        </div>
      </form>
    </Modal>
  );
}
