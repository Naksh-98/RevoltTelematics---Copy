import type { DeviceSession, FieldSeries, LogEntry, LogLevel, Point, TelemetryField } from "@/types/dashboard";
import type { Device } from "@/types/devices";
import type { SessionType } from "@/types/settings";

const field = (stream: string, name: string, label: string, unit: string, min: number, max: number): TelemetryField => ({ id: `${stream}.${name}`, stream, label, unit, min, max });
const stateField = (stream: string, name: string, label: string, states: string[]): TelemetryField => ({ ...field(stream, name, label, "", 0, states.length - 1), states });

export const telemetryFields: TelemetryField[] = [
  field("bms_telemetry", "soc", "State of charge", "%", 0, 100),
  field("bms_telemetry", "pack_voltage", "Pack voltage", "V", 42, 58),
  field("bms_telemetry", "pack_current", "Pack current", "A", -20, 60),
  field("bms_telemetry", "cell_delta", "Cell voltage delta", "mV", 0, 200),
  field("bms_telemetry", "pack_temp", "Pack temperature", "°C", 0, 80),
  stateField("bms_telemetry", "charging", "Charging", ["Off", "On"]),
  stateField("bms_telemetry", "contactor", "Main contactor", ["Open", "Closed"]),
  field("can_raw_frames", "speed", "Speed", "km/h", 0, 90),
  field("can_raw_frames", "motor_rpm", "Motor speed", "rpm", 0, 8000),
  field("can_raw_frames", "motor_temp", "Motor temperature", "°C", 0, 80),
  field("can_raw_frames", "controller_temp", "Controller temperature", "°C", 0, 80),
  field("can_raw_frames", "throttle", "Throttle", "%", 0, 100),
  stateField("can_raw_frames", "ignition", "Ignition", ["Off", "On"]),
  stateField("can_raw_frames", "ride_mode", "Ride mode", ["Eco", "City", "Sport"]),
  field("gps_location", "latitude", "Latitude", "°", -90, 90),
  field("gps_location", "longitude", "Longitude", "°", -180, 180),
  field("gps_location", "altitude", "Altitude", "m", 880, 940),
  field("gps_location", "satellites", "Satellites", "", 0, 16),
];

const cityCentre: Record<string, [number, number]> = {
  Bangalore: [12.9716, 77.5946],
  Mumbai: [19.076, 72.8777],
  Pune: [18.5204, 73.8567],
  Chennai: [13.0827, 80.2707],
  Hyderabad: [17.385, 78.4867],
  Delhi: [28.6139, 77.209],
};

const SAMPLES = 60;

/** Same text → same number from 0 to 1. */
function hash(text: string) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  // Mix again, or texts that differ only at the end give similar numbers.
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32;
}

/** Made-up readings, the same every time for the same device and time range. */
export function sampleSeries(device: Device, fieldIds: string[], from: number, to: number): FieldSeries[] {
  const step = Math.max(1000, (to - from) / SAMPLES);
  const end = Math.floor(to / step) * step;
  return telemetryFields
    .filter((f) => fieldIds.includes(f.id))
    .map((f) => {
      const seed = hash(device.id + f.id);
      const digits = f.unit === "°" ? 5 : f.max - f.min > 200 || f.unit === "" ? 0 : 1;
      const points = Array.from({ length: SAMPLES + 1 }, (_, i): Point => {
        const time = Math.round(end - (SAMPLES - i) * step);
        return [time, +reading(device, f, seed, i, time).toFixed(digits)];
      });
      return { device: device.id, field: f.id, points };
    });
}

function reading(device: Device, f: TelemetryField, seed: number, i: number, time: number): number {
  if (f.states) return Math.floor(hash(`${device.id}${f.id}${Math.floor((i + seed * 9) / 9)}`) * f.states.length);
  const turn = (i / SAMPLES) * 7 + hash(device.id) * 6;
  const [lat, lng] = cityCentre[device.city] ?? cityCentre.Bangalore;
  if (f.id === "gps_location.latitude") return lat + Math.sin(turn) * 0.03 + Math.sin(turn * 3) * 0.006;
  if (f.id === "gps_location.longitude") return lng + Math.cos(turn * 0.8) * 0.04;
  const span = f.max - f.min;
  return f.min + span * (0.45 + seed * 0.25 + Math.sin((i / SAMPLES) * 7 + seed * 6) * 0.14 + (hash(`${f.id}${time}`) - 0.5) * 0.05);
}

const logLines: [LogLevel, string, string][] = [
  ["Info", "mqtt", "Batch of 120 frames published"],
  ["Info", "gps", "3D fix, 14 satellites"],
  ["Debug", "can", "Bus 0 load 34%"],
  ["Warning", "bms", "Cell 7 below average by 42 mV"],
  ["Info", "ota", "No update waiting"],
  ["Error", "modem", "Connection lost, retry 1 of 3"],
  ["Warning", "thermal", "Controller above 70 °C"],
  ["Info", "modem", "Connected again"],
];

export function sampleLogs(device: Device, from: number, to: number): LogEntry[] {
  const count = 40;
  return Array.from({ length: count }, (_, i) => {
    const [level, tag, message] = logLines[Math.floor(hash(`${device.id}log${i}`) * logLines.length)];
    const time = Math.round(from + ((i + hash(`${device.id}at${i}`)) / count) * (to - from));
    return { id: `${device.id}-${i}`, time, device: device.id, level, tag, message };
  });
}

export function sampleSessions(device: Device, types: SessionType[], from: number, to: number): DeviceSession[] {
  if (types.length === 0) return [];
  const slot = (to - from) / 5;
  return Array.from({ length: 5 }, (_, i) => {
    const seed = hash(`${device.id}session${i}`);
    const start = Math.round(from + (i + seed * 0.4) * slot);
    const running = i === 4 && device.status === "online";
    return { id: `${device.id}-s${i}`, device: device.id, type: types[Math.floor(seed * types.length)].id, start, end: running ? null : Math.round(start + slot * (0.2 + seed * 0.35)) };
  });
}

/** Turns the sample text "2h 14m ago" into a time. */
export function lastSeenAt(device: Device): string | null {
  const parts = [...device.heartbeatAgo.matchAll(/(\d+)\s*([dhms])/g)];
  if (parts.length === 0) return null;
  const seconds = { d: 86_400, h: 3600, m: 60, s: 1 } as Record<string, number>;
  return new Date(Date.now() - parts.reduce((sum, [, n, unit]) => sum + Number(n) * seconds[unit], 0) * 1000).toISOString();
}
