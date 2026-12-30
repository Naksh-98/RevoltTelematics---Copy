"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { formatDuration, timeFormatter } from "@/lib/time-range";
import type { DashboardData, LogLevel, Panel } from "@/types/dashboard";
import type { Severity } from "@/types/alerts";
import { aggregate, aggregateLabel, formatAggregate, groupBy, joinAggregate, type PanelSeries } from "./panel-data";
import { PanelEmpty, PanelFooter } from "./panel-parts";
import { StatusTile } from "./value-panel";

type Props = { panel: Panel; data: DashboardData };

const severityTone: Record<Severity, string> = { Critical: "bg-rose-100/70 text-rose-700", Warning: "bg-amber-100/70 text-amber-700", Info: "bg-sky-100/70 text-sky-700" };
const row = "flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5";

export function AlertsPanel({ panel, data }: Props) {
  const { severity, grouped } = panel.options;
  const alerts = data.alerts.filter((a) => !severity || a.severity === severity);
  const open = alerts.filter((a) => !a.state.resolved).length;
  const groups = grouped ? [...groupBy(alerts, (a) => a.title).values()] : alerts.map((a) => [a]);
  return (
    <div className="flex flex-1 flex-col justify-between">
      {alerts.length === 0 ? (
        <PanelEmpty>No alerts.</PanelEmpty>
      ) : (
        <ul className="max-h-64 space-y-2.5 overflow-y-auto">
          {groups.map((group) => {
            const [a] = group;
            const resolved = group.every((x) => x.state.resolved);
            return (
              <li key={a.id} className={`${row} ${resolved ? "opacity-70" : ""}`}>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-800">{a.title}</p>
                  <p className="truncate text-[11px] text-slate-500">{group.length > 1 ? `${group.length} alerts` : `${a.vehicle} • ${a.state.label}`}</p>
                </div>
                <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${severityTone[a.severity]}`}>{a.severity}</span>
              </li>
            );
          })}
        </ul>
      )}
      <PanelFooter>
        <span>
          Open: <strong className="text-slate-800">{open}</strong> of {alerts.length}
        </span>
        <Link href="/alerts" className="font-sans text-xs font-medium text-sky-600 hover:text-sky-700">
          All alerts
        </Link>
      </PanelFooter>
    </div>
  );
}

const levelTone: Record<LogLevel, string> = { Error: "text-rose-400", Warning: "text-amber-400", Info: "text-sky-400", Debug: "text-slate-400" };
const LOG_BARS = 24;

export function LogsPanel({ panel, data }: Props) {
  const [search, setSearch] = useState(panel.options.search ?? "");
  const [level, setLevel] = useState(panel.options.level ?? "");
  const wanted = search.trim().toLowerCase();
  const logs = data.logs.filter((l) => (!level || l.level === level) && (!wanted || `${l.device} ${l.tag} ${l.message}`.toLowerCase().includes(wanted)));
  const time = timeFormatter(data.timezone, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const counts = Array<number>(LOG_BARS).fill(0);
  for (const l of logs) counts[Math.min(LOG_BARS - 1, Math.max(0, Math.floor(((l.time - data.from) / (data.to - data.from)) * LOG_BARS)))]++;
  const most = Math.max(1, ...counts);
  const input = "rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 focus:border-sky-500 focus:outline-none";

  return (
    <div className="flex flex-1 flex-col">
      <div className="mb-3 flex gap-2">
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search logs" placeholder="Search logs" className={`min-w-0 flex-1 placeholder:text-slate-500 ${input}`} />
        <select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Log level" className={input}>
          <option value="">All levels</option>
          {Object.keys(levelTone).map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
      </div>
      <div className="flex-1 overflow-hidden rounded-xl bg-slate-900 p-3.5 font-mono text-[11px] text-slate-300">
        <div className="mb-2 flex h-6 items-end gap-0.5 border-b border-slate-800" role="img" aria-label={`${logs.length} lines over time`}>
          {counts.map((c, i) => (
            <span key={i} className="flex-1 rounded-t-sm bg-sky-500/70" style={{ height: `${(c / most) * 100}%` }} />
          ))}
        </div>
        {logs.length === 0 ? (
          <p className="py-6 text-center text-slate-400">No matching lines.</p>
        ) : (
          <ul className="max-h-48 space-y-1.5 overflow-y-auto">
            {logs.map((l) => (
              <li key={l.id} className="break-words">
                <span className="text-slate-400">{time(l.time)}</span> <span className={`font-bold ${levelTone[l.level]}`}>{l.level}</span>{" "}
                {data.kind === "fleet" && <span className="text-slate-400">{l.device} </span>}
                <span className="text-emerald-400">{l.tag}</span> {l.message}
              </li>
            ))}
          </ul>
        )}
      </div>
      <PanelFooter>
        <span>
          {logs.length} of {data.logs.length} lines
        </span>
      </PanelFooter>
    </div>
  );
}

export function SessionsPanel({ panel, data, series }: Props & { series: PanelSeries[] }) {
  const { sessionType, aggregate: how = "avg", decimals } = panel.options;
  const fields = [...new Map(series.map((s) => [s.field.id, s.field])).values()];
  const sessions = data.sessions.filter((s) => !sessionType || s.type === sessionType).sort((a, b) => b.start - a.start);
  if (sessions.length === 0) return <PanelEmpty>No sessions in this time range.</PanelEmpty>;
  const time = timeFormatter(data.timezone, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  return (
    <div className="max-h-72 flex-1 overflow-auto rounded-xl border border-slate-100">
      <table className="w-full text-left text-xs">
        <thead className="sticky top-0 bg-slate-50 text-[11px] text-slate-500">
          <tr>
            {["Session", ...(data.kind === "fleet" ? ["Device"] : []), "Start", "Length", ...fields.map((f) => `${aggregateLabel(how)} ${f.label.toLowerCase()}`)].map((h) => (
              <th key={h} scope="col" className="px-3 py-2 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-800">
          {sessions.map((s) => {
            const end = s.end ?? data.to;
            return (
              <tr key={s.id}>
                <td className="px-3 py-2 font-medium">{data.sessionTypes.find((t) => t.id === s.type)?.name ?? "Unknown"}</td>
                {data.kind === "fleet" && <td className="px-3 py-2 font-mono whitespace-nowrap">{s.device}</td>}
                <td className="px-3 py-2 font-mono whitespace-nowrap text-slate-500">{time(s.start)}</td>
                <td className="px-3 py-2 font-mono whitespace-nowrap">
                  {formatDuration(end - s.start)}
                  {s.end === null && <span className="ml-1.5 rounded-md bg-emerald-100/70 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">Running</span>}
                </td>
                {fields.map((f) => {
                  const points = series.find((x) => x.device === s.device && x.field.id === f.id)?.points ?? [];
                  const value = aggregate(points.filter(([t]) => t >= s.start && t <= end).map(([, v]) => v), how);
                  return (
                    <td key={f.id} className="px-3 py-2 font-mono whitespace-nowrap">
                      {value === null ? "—" : joinAggregate(formatAggregate(f, value, how, decimals))}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function StreamsPanel({ panel, data }: Props) {
  const wanted = panel.options.streams ?? [];
  const streams = data.streams.filter((s) => wanted.length === 0 || wanted.includes(s.name));
  if (streams.length === 0) return <PanelEmpty>No streams.</PanelEmpty>;
  const active = streams.filter((s) => s.status === "Active");
  return (
    <div className="flex flex-1 flex-col justify-between">
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
        {streams.map((s) => (
          <StatusTile key={s.id} icon="sensors" label={s.name} title={s.name} state={s.status} on={s.status === "Active"} />
        ))}
      </div>
      <PanelFooter>
        <span>
          Active: <strong className="text-slate-800">{active.length}</strong> of {streams.length}
        </span>
        <span>
          <strong className="text-slate-800">{active.reduce((sum, s) => sum + s.messagesPerSecond, 0).toLocaleString("en-US")}</strong> msg/s
        </span>
      </PanelFooter>
    </div>
  );
}

export function WebPagePanel({ panel }: { panel: Panel }) {
  const { url } = panel.options;
  // Never our own site: a page from the same address could act as the signed-in user.
  const allowed = url?.startsWith("https://") && (typeof window === "undefined" || !url.startsWith(`${window.location.origin}/`));
  if (!allowed) return <PanelEmpty>This address cannot be shown.</PanelEmpty>;
  return (
    <div className="flex flex-1 flex-col">
      <iframe src={url} title={panel.title} loading="lazy" referrerPolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-forms allow-popups" className="min-h-72 w-full flex-1 rounded-xl border border-slate-200/60 bg-slate-50" />
      <PanelFooter>
        <span className="truncate">Blank? The site may not allow embedding.</span>
        <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-sans text-xs font-medium text-sky-600 hover:text-sky-700">
          Open <Icon name="open_in_new" className="text-[14px]" />
        </a>
      </PanelFooter>
    </div>
  );
}
