export const settingsTabs = [
  { href: "/settings/general", label: "General", icon: "tune" },
  { href: "/settings/users", label: "Users", icon: "group" },
  { href: "/settings/streams", label: "Streams", icon: "stream" },
  { href: "/settings/roles", label: "Roles", icon: "verified_user" },
  { href: "/settings/metadata", label: "Metadata", icon: "database" },
  { href: "/settings/api-keys", label: "API Keys", icon: "key" },
  { href: "/settings/session-types", label: "Session Types", icon: "schedule" },
] as const;

export const hardwareTypes = ["Other", "OBD-II Dongle", "CAN-FD Gateway", "Industrial Edge Node"];
export const timezones = [
  { value: "Asia/Kolkata", label: "UTC+05:30 (Asia/Kolkata)" },
  { value: "Etc/UTC", label: "UTC+00:00 (Etc/UTC)" },
  { value: "America/Los_Angeles", label: "UTC-08:00 (America/Los_Angeles)" },
  { value: "Europe/Berlin", label: "UTC+01:00 (Europe/Berlin)" },
];
export const canRetentionDays = [30, 90, 180, 365];
export const samplingRates = [1, 10, 50, 100];

export const streamProtocols = ["MQTT / v1.3", "WebSocket", "HTTPS"];
export const streamRetentionDays = [30, 60, 90, 180, 365];

export const roleAccess = [
  "Full System Access",
  "Fleet & Telemetry Read/Write",
  "QA & Diagnostics",
  "CAN/DBC & Firmware",
  "Test Bench Access",
  "Read-Only Dashboards",
];

export const metadataTypes = ["String", "Number", "Boolean", "SemVer", "Enum", "Date"];
export const loggingLevels = ["Full CAN + GPS", "BMS & Thermal", "Verbose Debug", "Audit & Checksum", "Snapshot Buffer"];
export const apiKeyScopes = ["Read/Write Telemetry", "Read-Only Dashboards", "Firmware & OTA", "Alerts Webhook"];
