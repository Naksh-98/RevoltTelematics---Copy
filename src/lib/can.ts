// Small CAN helpers used by the DBC parser screen (pure functions, no dependencies).

export type Endianness = "Intel (LE)" | "Motorola (BE)";

export type SignalDef = {
  name: string;
  description: string;
  /** Start bit (byte-aligned in this demo). */
  startBit: number;
  length: 8 | 16;
  endianness: Endianness;
  signed: boolean;
  factor: number;
  offset: number;
  min: number;
  max: number;
  unit: string;
  note: string;
};

/** CRC-8 SAE J1850 (poly 0x1D, init 0xFF, final XOR 0xFF). */
export function crc8J1850(bytes: number[]): number {
  let crc = 0xff;
  for (const b of bytes) {
    crc ^= b;
    for (let i = 0; i < 8; i++) crc = crc & 0x80 ? ((crc << 1) ^ 0x1d) & 0xff : (crc << 1) & 0xff;
  }
  return crc ^ 0xff;
}

/** Parse "0x0A 0x28 01 E8 …" into byte values. Returns null when any token is not a byte. */
export function parsePayload(text: string): number[] | null {
  const tokens = text.trim().split(/[\s,]+/).filter(Boolean);
  if (tokens.length === 0) return null;
  const bytes = tokens.map((t) => Number.parseInt(t.replace(/^0x/i, ""), 16));
  return bytes.every((b) => Number.isInteger(b) && b >= 0 && b <= 0xff) && tokens.every((t) => /^(0x)?[0-9a-f]{1,2}$/i.test(t)) ? bytes : null;
}

export const hex = (n: number, width = 2) => `0x${n.toString(16).toUpperCase().padStart(width, "0")}`;

export function formatPayload(bytes: number[]) {
  return bytes.map((b) => hex(b)).join(" ");
}

/** Append a J1850 CRC as the last byte of an 8-byte frame. */
export function withCrc(first7: number[]): number[] {
  return [...first7, crc8J1850(first7)];
}

export function rawValue(bytes: number[], s: SignalDef): number {
  const i = s.startBit / 8;
  let raw: number;
  if (s.length === 8) raw = bytes[i] ?? 0;
  else {
    const a = bytes[i] ?? 0;
    const b = bytes[i + 1] ?? 0;
    raw = s.endianness === "Motorola (BE)" ? (a << 8) | b : (b << 8) | a;
  }
  if (s.signed) {
    const top = 1 << (s.length - 1);
    if (raw & top) raw -= top * 2;
  }
  return raw;
}

export function physicalValue(bytes: number[], s: SignalDef): number {
  return rawValue(bytes, s) * s.factor + s.offset;
}

export function rawHex(bytes: number[], s: SignalDef): string {
  const i = s.startBit / 8;
  if (s.length === 8) return hex(bytes[i] ?? 0);
  const a = bytes[i] ?? 0;
  const b = bytes[i + 1] ?? 0;
  const v = s.endianness === "Motorola (BE)" ? (a << 8) | b : (b << 8) | a;
  return hex(v, 4);
}

export function formatPhysical(v: number, s: SignalDef): string {
  const decimals = s.factor < 0.1 ? 2 : 1;
  const signedPrefix = s.signed && v > 0 ? "+" : "";
  return `${signedPrefix}${v.toFixed(decimals)}`;
}
