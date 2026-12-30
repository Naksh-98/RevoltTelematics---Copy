"use client";

import { Icon } from "@/components/ui/icon";
import type { Alert, Metric } from "@/types/alerts";

const metricTone: Record<Metric["tone"], string> = {
  error: "text-error font-bold",
  secondary: "text-secondary font-semibold",
  "on-surface": "text-on-surface font-semibold",
  muted: "text-on-surface-variant font-semibold",
};

type Props = {
  alert: Alert;
  acknowledged: boolean;
  muted: boolean;
  onAction: (action: "dashboard" | "ack" | "mute" | "ticket" | "log" | "map" | "reroute", alert: Alert) => void;
};

const btn = "flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-1.5 font-label-md text-label-md whitespace-nowrap transition-all";
const primaryBtn = `${btn} bg-primary text-on-primary shadow-sm hover:bg-primary-container`;
const tonalBtn = `${btn} bg-surface-container text-on-surface hover:bg-surface-container-high disabled:cursor-default disabled:bg-secondary-fixed disabled:text-on-secondary-fixed`;
const outlineBtn = `${btn} border border-outline-variant text-on-surface-variant hover:bg-surface-container`;

function look(a: Alert) {
  if (a.severity === "Critical") return { bar: "bg-error", chip: "bg-error-container text-on-error-container", dot: "bg-error animate-pulse" };
  if (a.map) return { bar: "bg-primary", chip: "bg-surface-container-high text-primary", dot: "bg-primary" };
  if (a.severity === "Warning") return { bar: "bg-amber-500", chip: "bg-amber-100 text-amber-900", dot: "bg-amber-500" };
  return { bar: "bg-outline", chip: "bg-surface-container text-on-surface-variant", dot: "bg-outline" };
}

export function AlertCard({ alert: a, acknowledged, muted, onAction }: Props) {
  const style = look(a);
  const { resolved } = a.state;

  return (
    <article className="relative flex flex-col justify-between gap-6 overflow-hidden rounded-2xl bg-surface-container-lowest p-6 shadow-sm transition-all hover:shadow-md xl:flex-row xl:items-center">
      <div className={`absolute inset-y-0 left-0 w-1.5 ${resolved ? "bg-secondary" : style.bar}`} />

      <div className="min-w-0 flex-1 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-label-sm text-label-sm uppercase ${style.chip}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} /> {a.tag}
          </span>
          <span className="font-metric-mono text-label-sm text-on-surface-variant">{a.id}</span>
          <span className="text-outline-variant">•</span>
          <span className={`flex items-center gap-1 text-body-sm font-medium ${resolved ? "text-secondary" : a.severity === "Critical" ? "text-error" : "text-on-surface-variant"}`}>
            <Icon name={resolved ? "check_circle" : "schedule"} className="text-[14px]" /> {a.state.label}
          </span>
          {acknowledged && <span className="rounded-full bg-primary-fixed px-2.5 py-0.5 text-label-sm text-primary">Acknowledged</span>}
          {muted && <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-label-sm text-on-surface-variant">Muted 1h</span>}
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="min-w-0 flex-1">
            <h3 className="font-headline-sm text-headline-sm text-on-surface">{a.title}</h3>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-body-sm text-on-surface-variant">
              <span className="font-medium text-on-surface">Vehicle {a.vehicle}</span>
              <span>•</span>
              <span className="font-metric-mono">VIN: {a.vin}</span>
              {a.imei && (
                <>
                  <span>•</span>
                  <span className="font-metric-mono">IMEI: {a.imei}</span>
                </>
              )}
              {a.facts.map((f) => (
                <span key={f.label} className="flex gap-2">
                  <span>•</span>
                  <span>
                    {f.label}: <strong className={`font-metric-mono font-medium ${f.danger ? "text-error" : "text-on-surface"}`}>{f.value}</strong>
                  </span>
                </span>
              ))}
            </div>
            <p className="mt-1 font-metric-mono text-[11px] text-outline">
              Triggered {a.triggeredAt}
              {a.dispatcher && ` • Dispatcher: ${a.dispatcher}`}
            </p>
          </div>
          {a.map && (
            <div className="relative h-20 w-full shrink-0 overflow-hidden rounded-xl bg-surface-container bg-cover bg-center md:w-48" style={{ backgroundImage: "url('/images/route-map.png')" }}>
              <div className="absolute inset-0 flex items-center justify-center bg-primary/10">
                <span className="flex items-center gap-1 rounded bg-inverse-surface/80 px-2 py-0.5 font-metric-mono text-[10px] text-inverse-on-surface">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-error" /> OUT OF BOUNDS
                </span>
              </div>
            </div>
          )}
        </div>

        {a.metrics.length > 0 && (
          <div className={`grid grid-cols-2 gap-3 rounded-xl bg-surface-container-low p-3 ${a.metrics.length === 4 ? "max-w-3xl sm:grid-cols-4" : "max-w-xl sm:grid-cols-3"}`}>
            {a.metrics.map((m) => (
              <div key={m.label} className="space-y-0.5">
                <span className="block text-label-sm text-on-surface-variant uppercase">{m.label}</span>
                <p className={`font-metric-mono text-[15px] ${metricTone[m.tone]}`}>{m.value}</p>
                <span className="block text-label-sm font-normal text-outline">{m.note}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex shrink-0 flex-wrap gap-2 xl:w-48 xl:flex-col xl:items-stretch">
        {resolved ? (
          <button type="button" onClick={() => onAction("log", a)} className={tonalBtn}>
            <Icon name="receipt_long" className="text-[16px]" /> Incident Log
          </button>
        ) : (
          <>
            {a.map ? (
              <>
                <button type="button" onClick={() => onAction("map", a)} className={primaryBtn}>
                  <Icon name="my_location" className="text-[16px]" /> Live Map Pin
                </button>
                <button type="button" onClick={() => onAction("reroute", a)} className={tonalBtn}>
                  <Icon name="alt_route" className="text-[16px]" /> Reroute Vehicle
                </button>
              </>
            ) : (
              <button type="button" onClick={() => onAction("dashboard", a)} className={primaryBtn}>
                <Icon name="dashboard_customize" className="text-[16px]" /> View in Dashboard
              </button>
            )}
            <button type="button" disabled={acknowledged} onClick={() => onAction("ack", a)} className={tonalBtn}>
              <Icon name="check_circle" className="text-[16px]" /> {acknowledged ? "Acknowledged" : "Acknowledge"}
            </button>
            <div className="flex gap-2">
              <button type="button" onClick={() => onAction("mute", a)} className={`${outlineBtn} flex-1`}>
                {muted ? "Unmute" : "Mute 1h"}
              </button>
              <button type="button" onClick={() => onAction("ticket", a)} className={`${btn} flex-1 bg-error-container text-on-error-container hover:bg-error/20`}>
                Ticket
              </button>
            </div>
          </>
        )}
      </div>
    </article>
  );
}
