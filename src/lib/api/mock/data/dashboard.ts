import type { CanFrame, KpiCard, Tone } from "@/types/dashboard";

export const vehicle = {
  deviceId: "DEV-88349-X",
  model: "Ather 450X Gen 3",
  status: "Online",
  vin: "ME4JF50E9N1049281",
  bus: "CAN2.0B @ 500kbps",
  node: "Node #01",
};

export const kpis: KpiCard[] = [
  {
    label: "Battery SoC",
    icon: "battery_charging_full",
    iconTone: "emerald",
    value: "78%",
    unit: "2.88 kWh",
    unitStyle: "mono",
    badge: "84 km",
    badgeTone: "emerald",
    progress: 78,
    barTone: "emerald",
    footer: [["Nominal: 51.8V", "14.2A Disc."], ["Port: Unplugged", "Standby"]],
  },
  {
    label: "Vehicle State",
    icon: "electric_bolt",
    iconTone: "sky",
    value: "46",
    unit: "km/h",
    badge: "IGN ON",
    badgeTone: "sky",
    badgePulse: true,
    progress: 48,
    barTone: "sky",
    footer: [["Mode: SPORT", "Throttle: 32%"], ["Regen Braking:", "Level 2 (12%)"]],
  },
  {
    label: "Battery Health",
    icon: "health_and_safety",
    iconTone: "emerald",
    value: "96%",
    unit: "Optimal",
    badge: "284 Cycles",
    badgeTone: "slate",
    badgeMono: true,
    progress: 96,
    barTone: "emerald",
    footer: [["Degradation: 4.2%", "ΔV: 0.03V"], ["SN:", "BP-48V-3.7KWH-9082"]],
  },
  {
    label: "Thermal Envelope",
    icon: "thermostat",
    iconTone: "amber",
    value: "58.4°",
    unit: "C",
    badge: "Normal",
    badgeTone: "emerald",
    progress: 62,
    barTone: "amber",
    footer: [["Motor: 58.4°C", "MCU: 49.1°C"], ["Pack: 34.2°C", "Max: 70°C"]],
  },
  {
    label: "Distance & Odo",
    icon: "conversion_path",
    iconTone: "indigo",
    value: "14,892",
    unit: "km",
    badge: "+34.2 Today",
    badgeTone: "indigo",
    badgeMono: true,
    progress: 68,
    barTone: "indigo",
    footer: [["Trip A: 42.1 km", "Trip B: 18.5 km"], ["Avg: 38.4 km/h", "Max: 82 km/h"]],
  },
  {
    label: "Connectivity",
    icon: "cell_tower",
    iconTone: "emerald",
    value: "-78",
    unit: "dBm",
    badge: "4G LTE",
    badgeTone: "emerald",
    badgeMono: true,
    progress: 88,
    barTone: "emerald",
    footer: [["VCU: v2.8.4-rc2", "Aux: 12.42V"], ["Modem:", "v4.1.0-prod"]],
  },
];

export const route = {
  heading: "NE 42°",
  hdop: "0.8",
  lat: "12.9716° N",
  lon: "77.5946° E",
  satellites: 11,
  corridor: "ORR Bellandur → Marathahalli Vector",
  altitude: "914m MSL",
  stats: [
    { label: "Avg Velocity", value: "38.4 km/h", tone: "slate" as Tone },
    { label: "Trip Distance", value: "34.2 km", tone: "emerald" as Tone },
    { label: "Trip Accel Peak", value: "0.38 g", tone: "sky" as Tone },
    { label: "Elevation Shift", value: "+18.5 m", tone: "slate" as Tone },
  ],
};

/** Temperature series over the last 60 minutes, one sample every 5 min (°C). */
export const thermalSeries = [
  { key: "motor", label: "Motor", color: "#0284c7", dot: "bg-sky-600", width: 2.5, data: [41.2, 42.0, 43.1, 44.8, 47.0, 49.6, 52.1, 54.0, 55.6, 56.7, 57.4, 57.9, 58.4] },
  { key: "mcu", label: "MCU", color: "#6366f1", dot: "bg-indigo-500", width: 2, data: [38.5, 38.9, 39.6, 40.8, 42.2, 43.9, 45.4, 46.8, 47.7, 48.3, 48.7, 48.9, 49.1] },
  { key: "pack", label: "Pack", color: "#10b981", dot: "bg-emerald-500", width: 2, data: [29.4, 29.7, 30.1, 30.6, 31.0, 31.5, 32.0, 32.5, 33.0, 33.4, 33.8, 34.0, 34.2] },
];

export const thermalLimitC = 70;

export const cellVoltages = [4.12, 4.11, 4.13, 4.1, 4.12, 4.11, 4.12, 4.13];

export const cellDeltaThreshold = 0.05;

export const peripherals = [
  { name: "GPS Status", icon: "satellite_alt", state: "Locked (3D)", tone: "emerald" as Tone },
  { name: "GSM Status", icon: "cell_tower", state: "-78 dBm", tone: "emerald" as Tone },
  { name: "Headlamp", icon: "light_mode", state: "Low Beam", tone: "sky" as Tone },
  { name: "Left Ind.", icon: "turn_left", state: "OFF", tone: "slate" as Tone },
  { name: "Right Ind.", icon: "turn_right", state: "OFF", tone: "slate" as Tone },
  { name: "Horn Line", icon: "volume_up", state: "Idle", tone: "slate" as Tone },
  { name: "Left Brake", icon: "pan_tool", state: "Inactive", tone: "slate" as Tone },
  { name: "Right Brake", icon: "pan_tool", state: "Inactive", tone: "slate" as Tone },
  { name: "6-Axis IMU", icon: "screen_rotation", state: "0.02g Calib", tone: "emerald" as Tone },
];

/** Current trip, one sample every 5 min: speed in km/h, state of charge in %. */
export const socSpeedSeries = {
  speed: [0, 28, 41, 22, 55, 68, 49, 30, 52, 61, 38, 46],
  soc: [92, 91, 90, 89, 88, 86, 84, 83, 82, 80, 79, 78],
};

export const chargingProfile = [
  { label: "Discharge Rate", value: "-1.12% / km", tone: "slate" as Tone },
  { label: "Fast Charge Protocol", value: "CCS2 / Ather Grid", tone: "emerald" as Tone },
  { label: "Est. 0-80% Charge", value: "48 mins", tone: "sky" as Tone },
];

export const modeSecurity = {
  immobiliser: "Disarmed",
  modes: [
    { name: "ECO", note: "14m", active: false },
    { name: "RIDE", note: "22m", active: false },
    { name: "SPORT", note: "Active", active: true },
  ],
  lines: [
    { label: "Anti-Theft Geo", value: "ARMED", tone: "emerald" as Tone },
    { label: "Kill-Switch Line", value: "NORMAL", tone: "slate" as Tone },
  ],
};

export const firmwareManifest = [
  { label: "BMS Master", value: "v3.2.1-prod" },
  { label: "Motor Controller (MCU)", value: "v2.8.4-rel" },
  { label: "Vehicle Control Unit (VCU)", value: "v4.1.0-live" },
  { label: "Inverter Driver", value: "v1.9.0-k" },
  { label: "Battery Serial", value: "BP-48V-3.7KWH-9082", serial: true },
];

export const controllerInfo = {
  vcuVersion: "VCU v2.8.4",
  aux12v: "12.42V",
  vcuLoop: "8.2ms",
  bmsId: "0x18FF50E1",
};

export const diagnostics = {
  activeDtcs: 0,
  milLamp: "OFF",
  items: [
    { code: "BMS_Core (0x00)", description: "Traction Pack Overvoltage & Isolation", status: "Passed" as const },
    { code: "MCU_Inverter (0x00)", description: "Gate Driver Current & Phase Sense", status: "Passed" as const },
    { code: "P16A4-00 (Historical)", description: "Aux 12V Transient Low Drop (<10.8V)", status: "Cleared" as const },
  ],
};

export const canFrames: CanFrame[] = [
  { id: "0x18FF50E1", time: 183492.12, payload: "4E 12 22 3A 00 14 A8 0F", crc: "0x3B", tone: "emerald" },
  { id: "0x0CF11EA0", time: 183492.18, payload: "20 03 00 4C 2E 00 00 01", crc: "0x12", tone: "plain" },
  { id: "0x18EAFF01", time: 183492.24, payload: "EE FF 00 1B 02 19 7F 00", crc: "0x8C", tone: "amber" },
  { id: "0x18FF52E1", time: 183492.31, payload: "9C 9D 9D 9B 9C 9B 9D 9C", crc: "0x64", tone: "plain" },
];

export const canFramesPerSecond = 248;

export const canBusLoadPct = 34.2;
