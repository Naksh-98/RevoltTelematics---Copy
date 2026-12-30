import type { ApiKey, MetadataField, Role, SessionType, Stream, WorkspaceSettings, WorkspaceUser } from "@/types/settings";

// Fictional people. Do not put real names or email addresses in demo data.

/** The account that can sign in while API_MODE=mock. */
export const demoLogin = { userId: "69d523bc-49a2-4e32-9230-b349dbe428fd", password: "User@123" };

export const workspace: WorkspaceSettings = {
  projectName: "revoltbzero",
  workspaceId: "rv-ws-9821a",
  hardwareType: "Other",
  timezone: "Asia/Kolkata",
  canRetentionDays: 90,
  samplingHz: 10,
  autoArchive: true,
};

export const users: WorkspaceUser[] = [
  { id: demoLogin.userId, name: "Alex Thorne", email: "user@dummy.com", roleId: "admin" },
  { id: "93d1be30-1d79-49fb-9317-b74abd4772fe", name: "AWEV Service", email: "service@example.com", roleId: "awev-service" },
  { id: "890eb698-d34b-4c4b-ae42-9f2716ae18d1", name: "Casey Rivera", email: "casey.rivera@example.com", roleId: "quality" },
  { id: "a9c6428e-19cf-486c-95bc-49ce16f5f1ba", name: "Devon Park", email: "devon.park@example.com", roleId: "rnd" },
  { id: "9e7240c6-c16f-47d8-9307-ad50892dd650", name: "Ellis Moreau", email: "ellis.moreau@example.com", roleId: "rnd" },
  { id: "44201600-4fed-4b78-beef-4a86adb70c37", name: "Frankie Osei", email: "frankie.osei@example.com", roleId: "testing" },
  { id: "c5a1c8ae-9a88-448b-a7ab-ddd2f33cb186", name: "Jules Hart", email: "jules.hart@example.com", roleId: "admin" },
  { id: "c21d865e-1c40-4707-80d6-0b5f65a8645a", name: "Morgan Lund", email: "morgan.lund@example.com", roleId: "admin" },
  { id: "18ddb7d5-b07f-4b52-8a09-893f65e864ec", name: "Quinn Adler", email: "quinn.adler@example.com", roleId: "rnd" },
  { id: "3f53070a-6b8f-44ad-99c5-9867c2951ce8", name: "Sasha Bell", email: "sasha.bell@example.com", roleId: "admin" },
];

export const roles: Omit<Role, "userCount">[] = [
  { id: "admin", name: "admin", description: "Unrestricted administrative control over workspace settings, users, and billing.", access: "Full System Access" },
  { id: "awev-service", name: "AWEV SERVICE", description: "External service partner access for fleet operations and live telemetry streams.", access: "Fleet & Telemetry Read/Write" },
  { id: "quality", name: "Quality", description: "Quality assurance engineers monitoring vehicle health, alerts, and fault codes.", access: "QA & Diagnostics" },
  { id: "rnd", name: "RND", description: "Research & development team managing DBC definitions, CAN logs, and OTA.", access: "CAN/DBC & Firmware" },
  { id: "testing", name: "Testing Department", description: "Hardware-in-the-loop and test bench validation engineers.", access: "Test Bench Access" },
  { id: "viewer", name: "Viewer", description: "Read-only access to fleet dashboards, trips, and historical reports.", access: "Read-Only Dashboards" },
];

export const streams: Stream[] = [
  { id: "str-1", name: "can_raw_frames", protocol: "MQTT / v1.3", retentionDays: 30, status: "Active", messagesPerSecond: 14200, description: "" },
  { id: "str-2", name: "bms_telemetry", protocol: "MQTT / v1.3", retentionDays: 90, status: "Active", messagesPerSecond: 4800, description: "" },
  { id: "str-3", name: "gps_location", protocol: "WebSocket", retentionDays: 180, status: "Active", messagesPerSecond: 2100, description: "" },
  { id: "str-4", name: "fault_alerts", protocol: "MQTT / v1.3", retentionDays: 365, status: "Active", messagesPerSecond: 120, description: "" },
  { id: "str-5", name: "ota_diagnostics", protocol: "HTTPS", retentionDays: 60, status: "Paused", messagesPerSecond: 0, description: "" },
];

export const metadataFields: MetadataField[] = [
  { id: "md-1", key: "vehicle_model", type: "String", description: "Vehicle model designation e.g. RV400", required: true },
  { id: "md-2", key: "battery_pack_id", type: "String", description: "Serial number of installed Li-ion pack", required: true },
  { id: "md-3", key: "firmware_version", type: "SemVer", description: "Active ECU firmware build tag", required: true },
  { id: "md-4", key: "fleet_region", type: "Enum", description: "Assigned operational city or zone", required: false },
  { id: "md-5", key: "manufacturing_date", type: "Date", description: "Factory assembly completion date", required: false },
  { id: "md-6", key: "sim_iccid", type: "String", description: "Embedded eSIM identifier for cellular link", required: true },
];

export const sessionTypes: SessionType[] = [
  { id: "ses-1", name: "Drive Cycle", trigger: "Ignition On -> Off", timeoutMinutes: 15, timeoutMode: "idle", logging: "Full CAN + GPS" },
  { id: "ses-2", name: "Charging Session", trigger: "Charger Plugged In", timeoutMinutes: 5, timeoutMode: "idle", logging: "BMS & Thermal" },
  { id: "ses-3", name: "Diagnostic Bench", trigger: "Manual OBD/UDS Connect", timeoutMinutes: 30, timeoutMode: "idle", logging: "Verbose Debug" },
  { id: "ses-4", name: "OTA Update", trigger: "Firmware Package Push", timeoutMinutes: 10, timeoutMode: "idle", logging: "Audit & Checksum" },
  { id: "ses-5", name: "Fault Capture", trigger: "DTC / Critical Alert", timeoutMinutes: 2, timeoutMode: "post-trigger", logging: "Snapshot Buffer" },
];

const minutesAgo = (n: number) => new Date(Date.now() - n * 60_000).toISOString();

export const apiKeys = (): ApiKey[] => [
  { id: "key-1", name: "Production Ingestion", prefix: "rv_live_89a2...4f1c", scope: "Read/Write Telemetry", createdAt: "2025-01-12", lastUsedAt: minutesAgo(2) },
  { id: "key-2", name: "BI Analytics Export", prefix: "rv_read_31b7...9e02", scope: "Read-Only Dashboards", createdAt: "2025-02-04", lastUsedAt: minutesAgo(60) },
  { id: "key-3", name: "CI/CD OTA Deployer", prefix: "rv_ota_77c1...2d88", scope: "Firmware & OTA", createdAt: "2025-02-18", lastUsedAt: minutesAgo(3 * 1440) },
  { id: "key-4", name: "Partner Service Hook", prefix: "rv_ext_54d9...1a30", scope: "Alerts Webhook", createdAt: "2025-03-01", lastUsedAt: minutesAgo(14) },
];
