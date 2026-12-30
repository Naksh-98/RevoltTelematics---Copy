export type DeviceStatus = "online" | "warning" | "offline";

export type ProgressTone = "success" | "active" | "error";

export type Device = {
  id: string;
  hardwareRev: string;
  model: string;
  status: DeviceStatus;
  statusLabel: string;
  vin: string;
  imei: string;
  dealer: string;
  hub: string;
  city: string;
  state: string;
  country: string;
  heartbeatAgo: string;
  heartbeatAt: string;
  /** Broker round trip in ms; null when the device is not answering. */
  latencyMs: number | null;
  /** Battery state of charge in %; null when unknown. */
  soc: number | null;
  activeAlarms: number;
  firmware: string;
  action: { type: string; id: string; failed?: string };
  progress: { label: string; pct: number; tone: ProgressTone };
  shadow: {
    batteryVoltage: string;
    auxVoltage: string;
    bleMac: string;
    gitHash: string;
    controllerVersion: string;
    gpsFix: string;
    modemAppVersion: string;
    modemBaseband: string;
    iccid: string;
    msisdn: string;
    timestamp: string;
  };
  meta: { serial: string; friendlyName: string; fleet: string; nodeId: string };
  trail: { triggeredBy: string; triggeredAt: string; log: string[] };
};

export type DeviceList = { items: Device[]; total: number };

export type FleetStat = {
  label: string;
  icon?: string;
  iconTone?: string;
  pulse?: boolean;
  value: string;
  valueTone: string;
  unit: string;
  unitTone: string;
  footLeft: string;
  footRight?: string;
  action?: string;
};

export type DeviceSummary = {
  stats: FleetStat[];
  statusCounts: Record<DeviceStatus | "all", number>;
  dealers: string[];
  firmwareVersions: string[];
};

export type NewDeviceInput = {
  imei: string;
  name: string;
  serial: string;
  vin: string;
  dealer: string;
  state: string;
  city: string;
  country: string;
};

export type DeviceCommand = "UPDATE_FIRMWARE" | "UPDATE_CONFIG" | "DEACTIVATE";
export type CommandReceipt = { accepted: number };
