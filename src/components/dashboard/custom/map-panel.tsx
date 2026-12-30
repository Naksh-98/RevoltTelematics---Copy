"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Icon } from "@/components/ui/icon";
import { locationFields, mapTiles } from "@/lib/constants/panels";
import { metadataLabel } from "@/lib/device-metadata";
import type { DashboardData } from "@/types/dashboard";
import { PanelEmpty, PanelFooter } from "./panel-parts";

type Position = { lat: number; lng: number };
type View = { zoom: number; x: number; y: number };

const TILE = 256;
const MIN_ZOOM = 2;
const MAX_ZOOM = 17;
const MARGIN = 48;

/** Pixel position on the whole world map at `zoom` (Web Mercator, as tile servers use). */
function project({ lat, lng }: Position, zoom: number) {
  const world = TILE * 2 ** zoom;
  return { x: ((lng + 180) / 360) * world, y: ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * world };
}

/** The closest view that shows every position. */
function fit(positions: Position[], width: number, height: number): View {
  for (let zoom = 15; ; zoom--) {
    const all = positions.map((p) => project(p, zoom));
    const [xs, ys] = [all.map((p) => p.x), all.map((p) => p.y)];
    const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    if (zoom <= MIN_ZOOM || (right - left <= width - 2 * MARGIN && bottom - top <= height - 2 * MARGIN)) return { zoom, x: (left + right) / 2, y: (top + bottom) / 2 };
  }
}

/** Kilometres along the track. */
function distance(track: Position[]) {
  const rad = Math.PI / 180;
  return track.slice(1).reduce((sum, b, i) => {
    const a = track[i];
    const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
    return sum + 12_742 * Math.asin(Math.sqrt(h));
  }, 0);
}

function readTrack(data: DashboardData, device: string): Position[] {
  const pointsOf = (field: string) => data.series.find((s) => s.device === device && s.field === field)?.points ?? [];
  const lng = new Map(pointsOf(locationFields.longitude));
  return pointsOf(locationFields.latitude).flatMap(([t, lat]) => {
    const other = lng.get(t);
    // Trackers report 0, 0 when they have no fix.
    return other === undefined || (lat === 0 && other === 0) ? [] : [{ lat, lng: other }];
  });
}

export function MapPanel({ data, showTrack }: { data: DashboardData; showTrack: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; view: View } | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [moved, setMoved] = useState<View | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (!box.current) return;
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const tracks = [...new Set(data.series.map((s) => s.device))].map((device) => ({ device, track: readTrack(data, device) })).filter((t) => t.track.length > 0);
  if (tracks.length === 0) return <PanelEmpty>No location for this time range.</PanelEmpty>;

  const markers = tracks.map(({ device, track }) => ({ device, at: track[track.length - 1] }));
  const { width, height } = size;
  const view = moved ?? fit(showTrack ? tracks[0].track : markers.map((m) => m.at), width, height);
  const left = view.x - width / 2;
  const top = view.y - height / 2;
  const toScreen = (p: Position) => {
    const { x, y } = project(p, view.zoom);
    return { x: x - left, y: y - top };
  };

  const tiles: { key: string; src: string; x: number; y: number }[] = [];
  if (width > 0) {
    const count = 2 ** view.zoom;
    for (let ty = Math.max(0, Math.floor(top / TILE)); ty <= Math.min(count - 1, Math.floor((top + height) / TILE)); ty++) {
      for (let tx = Math.floor(left / TILE); tx <= Math.floor((left + width) / TILE); tx++) {
        tiles.push({ key: `${view.zoom}/${tx}/${ty}`, src: mapTiles.url(view.zoom, ((tx % count) + count) % count, ty), x: tx * TILE - left, y: ty * TILE - top });
      }
    }
  }

  const zoomBy = (step: number) => {
    const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, view.zoom + step));
    const scale = 2 ** (zoom - view.zoom);
    setMoved({ zoom, x: view.x * scale, y: view.y * scale });
  };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest("button, a")) return;
    drag.current = { x: e.clientX, y: e.clientY, view };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent) => {
    if (drag.current) setMoved({ ...drag.current.view, x: drag.current.view.x - (e.clientX - drag.current.x), y: drag.current.view.y - (e.clientY - drag.current.y) });
  };
  const endDrag = () => {
    drag.current = null;
  };

  const info = data.devices.find((d) => d.id === selected);
  const [firstTrack] = tracks;
  const startAt = toScreen(firstTrack.track[0]);

  return (
    <div className="flex flex-1 flex-col">
      <div
        ref={box}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className="relative isolate min-h-56 flex-1 cursor-grab touch-pan-y overflow-hidden rounded-xl border border-slate-200/60 bg-slate-100 active:cursor-grabbing"
      >
        {tiles.map((t) => (
          // Map tiles are already the right size; next/image would only add a detour.
          // eslint-disable-next-line @next/next/no-img-element
          <img key={t.key} src={t.src} alt="" draggable={false} width={TILE} height={TILE} className="absolute max-w-none select-none" style={{ left: t.x, top: t.y }} />
        ))}
        {showTrack && width > 0 && (
          <>
            <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
              <polyline points={firstTrack.track.map(toScreen).map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")} fill="none" stroke="#fff" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
              <polyline points={firstTrack.track.map(toScreen).map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")} fill="none" stroke="#0284c7" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
            </svg>
            <span className="pointer-events-none absolute h-3.5 w-3.5 -translate-1/2 rounded-full border-3 border-sky-600 bg-white" style={{ left: startAt.x, top: startAt.y }} />
          </>
        )}
        {width > 0 &&
          markers.map((m) => {
            const at = toScreen(m.at);
            return (
              <button
                key={m.device}
                type="button"
                aria-label={`Show ${m.device}`}
                aria-pressed={selected === m.device}
                onClick={() => setSelected(selected === m.device ? null : m.device)}
                className={`absolute flex h-8 w-8 -translate-1/2 items-center justify-center rounded-full border-2 border-white text-white shadow-md hover:z-10 ${selected === m.device ? "z-10 bg-slate-900" : "bg-sky-600"}`}
                style={{ left: at.x, top: at.y }}
              >
                <Icon name="moped" className="text-[17px]" />
              </button>
            );
          })}
        <div className="absolute top-3 right-3 z-20 flex flex-col overflow-hidden rounded-lg bg-white/95 text-slate-700 shadow-xs">
          {[
            { icon: "add", label: "Zoom in", run: () => zoomBy(1) },
            { icon: "remove", label: "Zoom out", run: () => zoomBy(-1) },
            { icon: "center_focus_strong", label: "Show everything", run: () => setMoved(null) },
          ].map((b) => (
            <button key={b.label} type="button" onClick={b.run} aria-label={b.label} title={b.label} className="flex size-8 items-center justify-center hover:bg-sky-50 hover:text-sky-700">
              <Icon name={b.icon} className="text-[17px]" />
            </button>
          ))}
        </div>
        {info && (
          <div className="absolute bottom-6 left-3 z-20 max-w-64 rounded-xl bg-white/95 px-3 py-2 text-[11px] text-slate-600 shadow-lg backdrop-blur-md">
            <p className="font-mono font-semibold text-slate-900">{info.id}</p>
            {["model", "city", "status"].map((key) => (
              <p key={key} className="truncate">
                {metadataLabel(key)}: <span className="text-slate-800 capitalize">{info.meta[key]}</span>
              </p>
            ))}
            <Link href={`/dashboard?device=${encodeURIComponent(info.id)}`} className="font-semibold text-sky-600 hover:text-sky-700">
              Open device dashboard
            </Link>
          </div>
        )}
        <a href={mapTiles.creditUrl} target="_blank" rel="noreferrer" className="absolute right-0 bottom-0 z-20 rounded-tl bg-white/90 px-1.5 py-0.5 text-[10px] text-slate-600 hover:underline">
          {mapTiles.credit}
        </a>
      </div>
      <PanelFooter>
        {showTrack ? (
          <>
            <span>
              Distance: <strong className="text-slate-800">{distance(firstTrack.track).toFixed(1)} km</strong>
            </span>
            <span>
              LAT {markers[0].at.lat.toFixed(4)} · LON {markers[0].at.lng.toFixed(4)}
            </span>
          </>
        ) : (
          <span>
            <strong className="text-slate-800">{markers.length}</strong> {markers.length === 1 ? "device" : "devices"} on the map
          </span>
        )}
      </PanelFooter>
    </div>
  );
}
