/*
 * A time range as text, so it fits in a URL:
 *   "6h"                           the last 6 hours
 *   "45m-30m"                      from 45 to 30 minutes ago
 *   "1735689600000-1735693200000"  between two times (ms since 1970)
 */
const unitMs: Record<string, number> = { m: 60_000, h: 3_600_000, d: 86_400_000 };
const MAX_MS = 366 * unitMs.d;

const RELATIVE = /^(\d{1,4})([mhd])(?:-(\d{1,4})([mhd]))?$/;
const ABSOLUTE = /^(\d{12,14})-(\d{12,14})$/;

/** null when the text is not a usable range. */
export function parseRange(text: string, now: number): { from: number; to: number } | null {
  const relative = RELATIVE.exec(text);
  const absolute = ABSOLUTE.exec(text);
  let from: number;
  let to: number;
  if (relative) {
    from = now - Number(relative[1]) * unitMs[relative[2]];
    to = relative[3] ? now - Number(relative[3]) * unitMs[relative[4]] : now;
  } else if (absolute) {
    from = Number(absolute[1]);
    to = Math.min(Number(absolute[2]), now);
  } else return null;
  return from < to && to - from <= MAX_MS ? { from, to } : null;
}

export function formatDuration(ms: number): string {
  const minutes = Math.round(ms / 60_000);
  if (minutes < 1) return `${Math.round(ms / 1000)}s`;
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return minutes % 60 ? `${hours}h ${minutes % 60}m` : `${hours}h`;
  return hours % 24 ? `${Math.floor(hours / 24)}d ${hours % 24}h` : `${hours / 24}d`;
}

/** Formats times in the workspace's timezone, so the server and every browser agree. */
export function timeFormatter(timezone: string, options: Intl.DateTimeFormatOptions) {
  const make = (timeZone: string) => new Intl.DateTimeFormat("en-GB", { ...options, timeZone });
  let format: Intl.DateTimeFormat;
  try {
    format = make(timezone);
  } catch {
    format = make("UTC");
  }
  return (time: number) => format.format(time);
}

export function rangeLabel(text: string, timezone: string): string {
  const relative = RELATIVE.exec(text);
  if (relative) return relative[3] ? `${relative[1]}${relative[2]} to ${relative[3]}${relative[4]} ago` : `Last ${text}`;
  const absolute = ABSOLUTE.exec(text);
  if (!absolute) return text;
  const format = timeFormatter(timezone, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  return `${format(Number(absolute[1]))} – ${format(Number(absolute[2]))}`;
}

/** "2026-01-31T18:30" as the wall clock of `timezone` shows it. The format of datetime-local inputs. */
export function toWallClock(time: number, timezone: string): string {
  const format = timeFormatter(timezone, { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const [day, month, year, hour, minute] = format(time).match(/\d+/g) ?? [];
  return `${year}-${month}-${day}T${hour}:${minute}`;
}

export function fromWallClock(text: string, timezone: string): number {
  const asUtc = Date.parse(`${text}Z`);
  const offset = (time: number) => Date.parse(`${toWallClock(time, timezone)}Z`) - time;
  // Twice, because the offset can differ on the other side of a clock change.
  return asUtc - offset(asUtc - offset(asUtc));
}
