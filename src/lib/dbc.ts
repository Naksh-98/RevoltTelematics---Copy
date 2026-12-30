// Minimal Vector DBC reader / writer: VERSION, BO_ (messages) and SG_ (signals).

import type { CanMessage } from "@/types/dbc";

export type ParsedSignal = {
  name: string;
  /** "" plain, "M" multiplexor, "m0" multiplexed. */
  mux: string;
  startBit: number;
  length: number;
  byteOrder: "Intel (LE)" | "Motorola (BE)";
  signed: boolean;
  factor: number;
  offset: number;
  min: number;
  max: number;
  unit: string;
};

export type ParsedMessage = { id: string; name: string; dlc: number; transmitter: string; signals: ParsedSignal[] };

export type ParsedDbc = { version: string; messages: ParsedMessage[]; signalCount: number; skipped: number };

const BO = /^BO_\s+(\d+)\s+(\w+)\s*:\s*(\d+)\s+(\w+)/;
const SG = /^SG_\s+(\w+)(?:\s+(M|m\d+M?))?\s*:\s*(\d+)\|(\d+)@([01])([+-])\s*\(\s*([^,\s]+)\s*,\s*([^)\s]+)\s*\)\s*\[\s*([^|\s]+)\s*\|\s*([^\]\s]+)\s*\]\s*"([^"]*)"/;

/** Extended (29-bit) frames have bit 31 set in the DBC message number. */
const EXTENDED = 0x80000000;

export function parseDbc(text: string): ParsedDbc {
  const messages: ParsedMessage[] = [];
  let current: ParsedMessage | null = null;
  let signalCount = 0;
  let skipped = 0;

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith("BO_ ")) {
      const m = BO.exec(line);
      current = null;
      if (!m) {
        skipped++;
        continue;
      }
      const num = Number(m[1]);
      const id = num >= EXTENDED ? num - EXTENDED : num;
      current = { id: `0x${id.toString(16).toUpperCase().padStart(num > 0x7ff ? 8 : 3, "0")}`, name: m[2], dlc: Number(m[3]), transmitter: m[4], signals: [] };
      messages.push(current);
    } else if (line.startsWith("SG_ ")) {
      const s = SG.exec(line);
      const nums = s ? [s[7], s[8], s[9], s[10]].map(Number) : [];
      if (!s || !current || nums.some(Number.isNaN)) {
        skipped++;
        continue;
      }
      const [factor, offset, min, max] = nums;
      current.signals.push({
        name: s[1],
        mux: s[2] ?? "",
        startBit: Number(s[3]),
        length: Number(s[4]),
        byteOrder: s[5] === "1" ? "Intel (LE)" : "Motorola (BE)",
        signed: s[6] === "-",
        factor,
        offset,
        min,
        max,
        unit: s[11],
      });
      signalCount++;
    }
  }

  return { version: /^\s*VERSION\s+"([^"]*)"/m.exec(text)?.[1] ?? "", messages, signalCount, skipped };
}

/** Profile fields derived from the parsed file. */
export function summarizeDbc(p: ParsedDbc) {
  return { messages: p.messages.length, signals: p.signalCount, parseNote: p.skipped ? `${p.skipped} lines skipped` : "100% Parsed" };
}

/** DBC start bit. The demo data stores the first byte's bit 0; Motorola signals start at that byte's MSB. */
const dbcStartBit = (startBit: number, bigEndian: boolean) => (bigEndian ? startBit + 7 : startBit);

/** Write CAN messages as .dbc text. */
export function dbcFromMessages(version: string, messages: CanMessage[]): string {
  const lines = [`VERSION "${version}"`, "", `BU_: ${[...new Set(messages.map((m) => m.transmitter))].join(" ")}`, ""];
  for (const m of messages) {
    lines.push(`BO_ ${Number.parseInt(m.id, 16) + EXTENDED} ${m.name}: ${m.dlc} ${m.transmitter}`);
    for (const s of m.signals) {
      const big = s.endianness === "Motorola (BE)";
      lines.push(
        ` SG_ ${s.name} : ${dbcStartBit(s.startBit, big)}|${s.length}@${big ? 0 : 1}${s.signed ? "-" : "+"} (${s.factor},${s.offset}) [${s.min}|${s.max}] "${s.unit}" Vector__XXX`,
      );
    }
    lines.push("");
  }
  return lines.join("\n");
}
