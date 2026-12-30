"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import { useTransientState } from "@/hooks/use-transient-state";
import { panelType, textColors, textSizes, textStyles } from "@/lib/constants/panels";
import { downloadCsv } from "@/lib/csv";
import { rangeLabel } from "@/lib/time-range";
import type { DashboardData, Panel, PanelSize } from "@/types/dashboard";
import { AlertsPanel, LogsPanel, SessionsPanel, StreamsPanel, WebPagePanel } from "./activity-panels";
import { BarPanel } from "./bar-panel";
import { LinePanel } from "./line-panel";
import { MapPanel } from "./map-panel";
import { aggregateLabel, formatAggregate, groupedBars, groupLabel, histogramBars, joinAggregate, panelSeries, toCsvRows, type PanelSeries } from "./panel-data";
import { PanelEmpty } from "./panel-parts";
import { PulsePanel } from "./pulse-panel";
import { TablePanel } from "./table-panel";
import { TimelinePanel } from "./timeline-panel";
import { GaugePanel, LedPanel, ValuePanel } from "./value-panel";

const sizeClass: Record<PanelSize, string> = { small: "", medium: "sm:col-span-2", full: "sm:col-span-2 lg:col-span-4" };

type Props = {
  panel: Panel;
  data: DashboardData;
  /** Half-width column, for the comparison view. */
  narrow?: boolean;
  onPickRange?: (range: string) => void;
  /** Set while the dashboard is being edited. */
  edit?: { isFirst: boolean; isLast: boolean; onMove: (by: -1 | 1) => void; onEdit: () => void; onClone: () => void; onDelete: () => void };
};

function subtitle(panel: Panel, data: DashboardData, series: PanelSeries[]): string {
  const { options } = panel;
  const range = rangeLabel(data.range, data.timezone);
  const label = series[0]?.field.label;
  if (panel.type === "bar") return `${aggregateLabel(options.aggregate ?? "avg")} ${label?.toLowerCase() ?? ""} by ${groupLabel(panel, data)} • ${range}`;
  if (panel.type === "histogram") return `How often each ${label?.toLowerCase() ?? "value"} was read • ${range}`;
  if (panel.type === "table" && data.kind === "fleet") return `Latest reading of each device • ${range}`;
  if (["alerts", "streams", "pulse", "led"].includes(panel.type)) return panel.type === "led" ? `Latest of ${range.toLowerCase()}` : "Current status";
  return range;
}

function PanelBody({ panel, data, series, onPickRange }: Pick<Props, "panel" | "data" | "onPickRange"> & { series: PanelSeries[] }): ReactNode {
  const { options } = panel;
  if (panel.fields.length > 0 && series.length === 0 && panel.type !== "sessions") return <PanelEmpty />;
  switch (panel.type) {
    case "line":
      return <LinePanel series={series} options={options} data={data} />;
    case "bar": {
      const how = options.aggregate ?? "avg";
      return <BarPanel bars={groupedBars(panel, series, data)} format={(v) => joinAggregate(formatAggregate(series[0].field, v, how, options.decimals))} footer={aggregateLabel(how)} />;
    }
    case "histogram":
      return <BarPanel joined bars={histogramBars(series, options.bins)} format={(v) => `${v.toLocaleString("en-US")} readings`} footer={`${series[0].field.label}${series[0].field.unit && ` (${series[0].field.unit})`}`} />;
    case "value":
      return <ValuePanel panel={panel} series={series} data={data} />;
    case "gauge":
      return <GaugePanel panel={panel} series={series} />;
    case "table":
      return <TablePanel panel={panel} series={series} data={data} />;
    case "timeline":
      return <TimelinePanel series={series} data={data} onPickRange={options.zoomOnClick ? onPickRange : undefined} />;
    case "led":
      return <LedPanel panel={panel} series={series} />;
    case "map":
    case "track":
      return <MapPanel data={data} showTrack={panel.type === "track"} />;
    case "sessions":
      return <SessionsPanel panel={panel} data={data} series={series} />;
    case "alerts":
      return <AlertsPanel panel={panel} data={data} />;
    case "logs":
      // Start again from the saved search after the panel is edited.
      return <LogsPanel key={`${options.level}|${options.search}`} panel={panel} data={data} />;
    case "streams":
      return <StreamsPanel panel={panel} data={data} />;
    case "pulse":
      return <PulsePanel data={data} />;
    case "iframe":
      return <WebPagePanel panel={panel} />;
    case "text": {
      const pick = (list: { value: string; className: string }[], value?: string) => (list.find((x) => x.value === value) ?? list[0]).className;
      return <p className={`leading-relaxed break-words whitespace-pre-wrap ${pick(textSizes, options.textSize)} ${pick(textStyles, options.textStyle)} ${pick(textColors, options.textColor)}`}>{options.text}</p>;
    }
  }
}

export function PanelCard({ panel, data, narrow, onPickRange, edit }: Props) {
  const card = useRef<HTMLElement>(null);
  const toast = useToast();
  const [large, setLarge] = useTransientState(false);
  const { title, type } = panel;
  const series = panelSeries(panel, data);
  const hasReadings = series.some((s) => s.points.length > 0);
  const isFigure = type === "value";

  useEffect(() => {
    if (!large) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !document.fullscreenElement && setLarge(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [large, setLarge]);

  const toggleFullscreen = () => {
    const change = document.fullscreenElement ? document.exitFullscreen() : card.current?.requestFullscreen?.();
    if (!change) return toast("This browser has no full screen mode", "error");
    change.catch(() => toast("Full screen was blocked by the browser", "error"));
  };
  const close = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    setLarge(false);
  };

  const place = large ? "fixed inset-0 z-[55] m-0! overflow-y-auto p-6 sm:p-10" : `rounded-2xl border shadow-xs ${isFigure ? "p-4" : "p-6"} ${edit ? "border-dashed border-sky-300" : "border-slate-200/80"} ${narrow ? (panel.size === "small" ? "" : "sm:col-span-2") : sizeClass[panel.size]}`;

  return (
    <section ref={card} aria-label={title} className={`group flex min-w-0 flex-col bg-white ${place}`}>
      <div className={`flex items-start justify-between gap-2 ${isFigure && !large ? "mb-2" : "mb-4"}`}>
        <div className="flex min-w-0 items-start gap-2">
          {!isFigure && <Icon name={panelType(type).icon} className="mt-0.5 text-[18px] text-sky-600" />}
          <div className="min-w-0">
            <h2 className={isFigure && !large ? "text-[11px] font-semibold tracking-wider break-words text-slate-500 uppercase" : "text-sm font-bold break-words text-slate-900"}>{title}</h2>
            {!isFigure && type !== "text" && type !== "iframe" && <p className="mt-0.5 text-xs text-slate-500">{subtitle(panel, data, series)}</p>}
          </div>
        </div>
        {!edit && (
          <div className="-mt-1.5 -mr-1.5 flex shrink-0 text-slate-400">
            {hasReadings && <PanelButton icon="download" label={`Download ${title} as CSV`} onClick={() => downloadCsv(title, toCsvRows(series, data.kind === "fleet"))} />}
            {large && <PanelButton icon="fullscreen" label={`Full screen ${title}`} onClick={toggleFullscreen} />}
            {type !== "text" && <PanelButton icon={large ? "close_fullscreen" : "open_in_full"} label={large ? `Close ${title}` : `Enlarge ${title}`} onClick={large ? close : () => setLarge(true)} />}
          </div>
        )}
      </div>
      {edit && (
        <div className="mb-3 flex flex-wrap gap-0.5 rounded-xl bg-slate-50 p-1 text-slate-500">
          <PanelButton icon="arrow_back" label={`Move ${title} earlier`} disabled={edit.isFirst} onClick={() => edit.onMove(-1)} />
          <PanelButton icon="arrow_forward" label={`Move ${title} later`} disabled={edit.isLast} onClick={() => edit.onMove(1)} />
          <PanelButton icon="edit" label={`Edit ${title}`} onClick={edit.onEdit} />
          <PanelButton icon="content_copy" label={`Clone ${title}`} onClick={edit.onClone} />
          <PanelButton icon="delete" label={`Delete ${title}`} onClick={edit.onDelete} />
        </div>
      )}
      <PanelBody panel={panel} data={data} series={series} onPickRange={onPickRange} />
    </section>
  );
}

function PanelButton({ icon, label, disabled, onClick }: { icon: string; label: string; disabled?: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={label} title={label} className="flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-sky-50 hover:text-sky-700 disabled:opacity-30">
      <Icon name={icon} className="text-[17px]" />
    </button>
  );
}
