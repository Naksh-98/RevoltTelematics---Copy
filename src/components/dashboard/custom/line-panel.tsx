"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { seriesColors } from "@/lib/constants/panels";
import { timeFormatter } from "@/lib/time-range";
import type { DashboardData, PanelOptions } from "@/types/dashboard";
import { smoothLine } from "../smooth-path";
import { formatNumber, formatReading, type PanelSeries } from "./panel-data";
import { PanelEmpty } from "./panel-parts";

const W = 1000;
const H = 200;
const DAY = 86_400_000;

/** About four round numbers that cover min to max. */
function ticks(min: number, max: number) {
  const span = max - min || Math.abs(max) || 1;
  const power = 10 ** Math.floor(Math.log10(span / 3));
  const step = [1, 2, 5, 10].map((m) => m * power).find((s) => span / s <= 4) ?? power * 10;
  const first = Math.floor(min / step);
  const last = Math.max(Math.ceil(max / step), first + 1);
  return Array.from({ length: last - first + 1 }, (_, i) => +((first + i) * step).toPrecision(12));
}

const nearest = (points: PanelSeries["points"], time: number) => points.reduce((best, p) => (Math.abs(p[0] - time) < Math.abs(best[0] - time) ? p : best));

type Props = { series: PanelSeries[]; options: PanelOptions; data: DashboardData };

export function LinePanel({ series, options, data }: Props) {
  const [hover, setHover] = useState<number | null>(null);
  const drawn = series.map((s, i) => ({ ...s, color: seriesColors[i] })).filter((s) => s.points.length > 0);
  if (drawn.length === 0) return <PanelEmpty />;

  const { timezone } = data;
  const limits = [
    { label: "Upper limit", value: options.thresholdHigh },
    { label: "Lower limit", value: options.thresholdLow },
  ].flatMap((l) => (l.value === undefined ? [] : [{ label: l.label, value: l.value }]));
  const all = drawn.flatMap((s) => s.points);
  const values = [...all.map(([, v]) => v), ...limits.map((l) => l.value)];
  const auto = ticks(options.min ?? values.reduce((a, b) => Math.min(a, b)), options.max ?? values.reduce((a, b) => Math.max(a, b)));
  const low = options.min ?? auto[0];
  const high = Math.max(options.max ?? auto[auto.length - 1], low + 1e-9);
  const marks = auto.filter((m) => m >= low && m <= high);
  const times = [...new Set(all.map(([t]) => t))].sort((a, b) => a - b);
  const [start, end] = [times[0], times[times.length - 1]];
  const x = (t: number) => (end === start ? 0.5 : (t - start) / (end - start));
  const y = (v: number) => 1 - (v - low) / (high - low);
  const at = ([t, v]: [number, number]) => [x(t) * W, y(v) * H] as const;

  const axisTime = timeFormatter(timezone, end - start > 2 * DAY ? { day: "2-digit", month: "short" } : { hour: "2-digit", minute: "2-digit" });
  const fullTime = timeFormatter(timezone, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  const time = hover === null ? null : times[Math.min(hover, times.length - 1)];

  const onPointer = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const wanted = start + ((e.clientX - box.left) / box.width) * (end - start);
    setHover(times.reduce((best, t, i) => (Math.abs(t - wanted) < Math.abs(times[best] - wanted) ? i : best), 0));
  };
  const onKey = (e: KeyboardEvent) => {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!move) return;
    e.preventDefault();
    setHover((i) => Math.min(times.length - 1, Math.max(0, (i ?? times.length) + move)));
  };

  return (
    <div className="flex flex-1 flex-col">
      <ul className="mb-4 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-slate-700">
        {drawn.map((s) => (
          <li key={s.field.id} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
            {s.field.label} {formatReading(s.field, s.points[s.points.length - 1][1])}
          </li>
        ))}
      </ul>
      <div className="flex min-h-40 flex-1 gap-2">
        <div className="relative w-10 shrink-0 font-mono text-[10px] text-slate-500" aria-hidden="true">
          {marks.map((m) => (
            <span key={m} className="absolute right-0 -translate-y-1/2" style={{ top: `${y(m) * 100}%` }}>
              {formatNumber(m)}
            </span>
          ))}
        </div>
        <div
          tabIndex={0}
          role="group"
          aria-label={`${drawn.map((s) => s.field.label).join(", ")} chart. Use the left and right arrow keys to read values.`}
          onPointerMove={onPointer}
          onPointerLeave={() => setHover(null)}
          onKeyDown={onKey}
          onBlur={() => setHover(null)}
          className="relative flex-1 rounded focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none"
        >
          {/* A fixed axis can leave readings outside it; cut those off. */}
          <svg className={`absolute inset-0 h-full w-full ${options.min === undefined && options.max === undefined ? "overflow-visible" : "overflow-hidden"}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            {marks.map((m) => (
              <line key={m} x1="0" x2={W} y1={y(m) * H} y2={y(m) * H} stroke="#f1f5f9" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            ))}
            {limits.map((l) => (
              <line key={l.label} x1="0" x2={W} y1={y(l.value) * H} y2={y(l.value) * H} stroke="#f43f5e" strokeWidth="1.2" strokeDasharray="4 4" opacity="0.6" vectorEffect="non-scaling-stroke" />
            ))}
            {drawn.map((s) => {
              const pts = s.points.map(at);
              const line = smoothLine(pts);
              return (
                <g key={s.field.id}>
                  {options.area && <path d={`${line} L${pts[pts.length - 1][0]},${H} L${pts[0][0]},${H} Z`} fill={s.color} opacity="0.1" />}
                  <path d={line} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                  {/* Zero-length strokes stay round although the drawing is stretched. */}
                  {(options.points || pts.length === 1) && (
                    <path d={pts.map(([px, py]) => `M${px.toFixed(1)},${py.toFixed(1)}h0`).join("")} stroke={s.color} strokeWidth="6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                  )}
                </g>
              );
            })}
          </svg>
          {limits
            .filter((l) => l.value >= low && l.value <= high)
            .map((l) => (
              <span key={l.label} className="pointer-events-none absolute right-0 -translate-y-full font-mono text-[10px] text-rose-600" style={{ top: `${y(l.value) * 100}%` }}>
                {l.label} {formatReading(drawn[0].field, l.value)}
              </span>
            ))}
          {time !== null && (
            <>
              <span className="pointer-events-none absolute inset-y-0 w-px bg-slate-400" style={{ left: `${x(time) * 100}%` }} />
              <div
                role="status"
                className={`pointer-events-none absolute top-0 z-10 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs whitespace-nowrap shadow-lg ${x(time) > 0.5 ? "-translate-x-full" : ""}`}
                style={{ left: `calc(${x(time) * 100}% + ${x(time) > 0.5 ? -8 : 8}px)` }}
              >
                <p className="mb-1 font-mono text-[11px] text-slate-500">{fullTime(time)}</p>
                {drawn.map((s) => (
                  <p key={s.field.id} className="flex items-center gap-2">
                    <span className="h-0.5 w-3 rounded-full" style={{ background: s.color }} />
                    <span className="font-semibold text-slate-900">{formatReading(s.field, nearest(s.points, time)[1])}</span>
                    <span className="text-slate-500">{s.field.label}</span>
                  </p>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      <div className="mt-3 flex justify-between border-t border-slate-100 pt-3 pl-12 font-mono text-[11px] text-slate-500" aria-hidden="true">
        {[0, 0.25, 0.5, 0.75, 1].map((part) => (
          <span key={part} className={part === 0.25 || part === 0.75 ? "hidden sm:inline" : part === 1 ? "font-semibold text-slate-700" : ""}>
            {axisTime(start + (end - start) * part)}
          </span>
        ))}
      </div>
    </div>
  );
}
