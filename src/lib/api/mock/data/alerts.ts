import type { Alert, Integration, Rule } from "@/types/alerts";

export const alertMetrics = {
  active: { total: 18, critical: 2, warning: 6, info: 10 },
  mtta: { value: "4m 12s", change: "-18%", bar: 72 },
  topRule: { name: "BMS Cell Delta", condition: "Δ > 150mV", instances: 8, bar: 65 },
  geofence: { value: "99.4%", note: "1 active corridor breach", bar: 99.4 },
  categoryCounts: { all: 18, bms: 8, geofence: 4, controller: 4, soc: 2 },
};

export const alerts: Alert[] = [
  {
    id: "ALR-0001",
    category: "bms",
    severity: "Critical",
    tag: "Critical Fault",
    icon: "electric_meter",
    title: "BMS Cell Voltage Delta > 150mV",
    state: { label: "Ongoing (Cell #07 Imbalance)", resolved: false },
    imei: "864920048192841",
    vehicle: "DEV-88349-X",
    vin: "ME4JF50E9N1049281",
    facts: [{ label: "Active duration", value: "22m 14s", danger: true }],
    triggeredAt: "2025-02-18 14:10:02 UTC",
    dispatcher: "Node P-East-04",
    metrics: [
      { label: "Cell Voltage Delta", value: "184 mV", note: "Limit: 150mV", tone: "error" },
      { label: "Lowest Cell (#07)", value: "3.41 V", note: "Critical Dip", tone: "on-surface" },
      { label: "Pack State of Charge", value: "64.2%", note: "Nominal Pack", tone: "on-surface" },
      { label: "Telemetry Confidence", value: "99.8%", note: "Loss: 0.02%", tone: "secondary" },
    ],
  },
  {
    id: "ALR-0002",
    category: "controller",
    severity: "Warning",
    tag: "Thermal Warning",
    icon: "thermostat",
    title: "Controller Temp > 75°C for 30s",
    state: { label: "Resolved 7m 04s ago", resolved: true },
    vehicle: "DEV-90122-A",
    vin: "1FTYR2X84MKA02941",
    facts: [
      { label: "Start", value: "13:45:10 UTC" },
      { label: "End", value: "13:52:14 UTC" },
      { label: "Peak Temp", value: "78.6°C", danger: true },
      { label: "Cooling State", value: "DERATED" },
    ],
    triggeredAt: "2025-02-18 13:45:10 UTC",
    metrics: [
      { label: "Current Controller Temp", value: "61.4°C", note: "Normal", tone: "secondary" },
      { label: "Inverter Load at Event", value: "88.0%", note: "High Duty", tone: "on-surface" },
      { label: "Post-Cooling Recovery", value: "4m 12s", note: "Optimal", tone: "secondary" },
    ],
  },
  {
    id: "ALR-0003",
    category: "geofence",
    severity: "Warning",
    tag: "Geofence Dispatch",
    icon: "wrong_location",
    title: "Exited Allowed Corridor: Metro Ring Road",
    state: { label: "Ongoing", resolved: false },
    vehicle: "DEV-44120-G",
    vin: "ME4JF50E9N1049999",
    facts: [
      { label: "Breached", value: "1h 12m ago" },
      { label: "Speed", value: "68 km/h" },
      { label: "Heading", value: "284° WNW" },
    ],
    triggeredAt: "2025-02-18 13:20:41 UTC",
    metrics: [],
    map: true,
  },
  {
    id: "ALR-0004",
    category: "soc",
    severity: "Warning",
    tag: "Low SoC",
    icon: "battery_alert",
    title: "Pack SoC below 15% while on route",
    state: { label: "Ongoing", resolved: false },
    vehicle: "DEV-55419-B",
    vin: "MA3ER84L3M1093849",
    facts: [{ label: "Active duration", value: "29m 21s" }],
    triggeredAt: "2025-02-18 14:02:55 UTC",
    metrics: [
      { label: "Pack SoC", value: "13.8%", note: "Limit: 15%", tone: "error" },
      { label: "Range Left", value: "9 km", note: "Eco estimate", tone: "on-surface" },
      { label: "Nearest Charger", value: "2.4 km", note: "Reachable", tone: "secondary" },
    ],
  },
];

export const rules: Rule[] = [
  { id: "SIG-BMS-0912", name: "BMS Cell Voltage Divergence", expression: "bms.cell_delta_mv > 150", severity: "Critical", channels: ["Slack #fleet-ops", "PagerDuty", "SMS"], enabled: true },
  { id: "SIG-INV-4410", name: "Controller Thermal Runaway Guard", expression: "controller.temp_c > 75 FOR 30s", severity: "Warning", channels: ["Slack #telemetry", "Email Digest"], enabled: true },
  { id: "SIG-BMS-0105", name: "Rapid Pack SoC Depletion", expression: "delta(bms.soc, 5m) < -8%", severity: "Warning", channels: ["Slack #fleet-ops"], enabled: true },
  { id: "SIG-NET-8822", name: "Excess Idle CAN Ping Rate", expression: "can.frames_per_sec > 4200", severity: "Info", channels: ["Webhook (Datadog)"], enabled: false },
];

export const compiledRuleCount = 24;

export const integrations: Integration[] = [
  {
    name: "Slack Incoming Webhook",
    description: "Instant push to operational channels",
    icon: null,
    iconTone: "text-primary",
    status: "Active",
    field: { label: "Endpoint URL", value: "https://hooks.slack.com/services/T0000/B0000/xxxxxxxxxxxx" },
    extra: { label: "Default Channel", value: "#fleet-ops-urgent", tone: "text-primary" },
  },
  {
    name: "PagerDuty Escalation",
    description: "P1 on-call engineering dispatch",
    icon: "notifications_active",
    iconTone: "text-error",
    status: "Active",
    field: { label: "Routing Key (Encrypted)", value: "pd_demo_0000000000000000", secret: true },
    extra: { label: "Escalation Policy", value: "EP-Vehicle-Powertrain", tone: "text-on-surface" },
  },
  {
    name: "SMS Gateway (Twilio)",
    description: "Critical SMS text to on-shift engineers",
    icon: "sms",
    iconTone: "text-primary",
    status: "Ready",
    field: { label: "Emergency Phone Roster", value: "+1 (555) 010-0001, +1 (555) 010-0002" },
  },
  {
    name: "Fleet Webhook Event Stream",
    description: "JSON payload push to custom ERP",
    icon: "webhook",
    iconTone: "text-secondary",
    status: "Idle",
    field: { label: "Destination HTTP POST URI", value: "https://telemetry-gateway.example.internal/v2/events" },
  },
];

export const throttlePolicies = [
  { label: "Max Rate Per Vehicle", value: "5 alerts / 10m", tone: "text-primary", note: "Prevents alert storming during sensor oscillation." },
  { label: "Warning Digest Window", value: "Every 15 min", tone: "text-on-surface", note: "Groups minor controller flags into single digest." },
  { label: "Critical Escalation Delay", value: "0 sec (Instant)", tone: "text-error", note: "Bypasses throttle to dispatch on-call immediately." },
];
