/** "2 mins ago" for an ISO time. */
export function relativeTime(iso: string): string {
  const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 60_000));
  const ago = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"} ago`;
  if (minutes < 1) return "Just now";
  if (minutes < 60) return ago(minutes, "min");
  if (minutes < 1440) return ago(Math.floor(minutes / 60), "hour");
  return ago(Math.floor(minutes / 1440), "day");
}
