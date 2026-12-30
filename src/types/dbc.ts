import type { SignalDef } from "@/lib/can";

export type DbcProfile = {
  file: string;
  version: string;
  description: string;
  platform: string;
  status: "Active" | "Testing" | "Draft";
  checksum: string;
  messages: number;
  signals: number;
  parseNote: string;
  bus: "CAN 2.0B" | "CAN FD";
  baud: string;
  icon: string;
  units: string;
  fleet: string;
  testMessageId: string;
  /** Raw .dbc text. */
  source: string;
  /** Demo file: its text holds only the sample messages, so it does not match the listed counts. */
  isSample?: boolean;
};

export type CanMessage = {
  id: string;
  name: string;
  cycle: string;
  dlc: number;
  summary: string;
  transmitter: string;
  standard: string;
  /** Sample frame used for the "live decoded value" column and the decoder demo. */
  sample: number[];
  signals: SignalDef[];
};

export type DbcStat = {
  label: string;
  value: string;
  valueSuffix?: string;
  badge?: string;
  icon?: string;
  right: string;
  footLeft: string;
  footRight: string;
};

export type CanMessageList = { items: CanMessage[]; hiddenCount: number };
