// Every backend path in one place. When the real API differs, change it here
// (and in mock/router.ts, which answers the same paths).

const id = encodeURIComponent;

const settings = {
  users: "/users",
  roles: "/roles",
  streams: "/streams",
  metadata: "/metadata-fields",
  sessionTypes: "/session-types",
};

/** `kind` can come from the browser, so check it. */
function settingsList(kind: keyof typeof settings) {
  if (!Object.hasOwn(settings, kind)) throw new Error("Unknown settings list");
  return settings[kind];
}

export const endpoints = {
  health: "/health",
  login: "/auth/login",
  logout: "/auth/logout",
  forgotPassword: "/auth/forgot-password",

  me: "/me",
  fleetSummary: "/fleet/summary",

  devices: "/devices",
  deviceSummary: "/devices/summary",
  deviceCommands: "/devices/commands",
  deviceTelemetry: (deviceId: string) => `/devices/${id(deviceId)}/telemetry`,
  deviceLastSeen: "/devices/last-seen",

  telemetryFields: "/telemetry-fields",
  series: "/series",
  logs: "/logs",
  sessions: "/sessions",

  dashboards: "/dashboards",
  dashboard: (dashboardId: string) => `/dashboards/${id(dashboardId)}`,
  dashboardVersions: (dashboardId: string) => `/dashboards/${id(dashboardId)}/versions`,
  dashboardVersion: (dashboardId: string, versionId: string) => `/dashboards/${id(dashboardId)}/versions/${id(versionId)}`,
  dashboardRestore: (dashboardId: string, versionId: string) => `/dashboards/${id(dashboardId)}/versions/${id(versionId)}/restore`,

  alerts: "/alerts",
  alertMetrics: "/alerts/metrics",
  alertAcknowledge: (alertId: string) => `/alerts/${id(alertId)}/acknowledge`,
  alertMute: (alertId: string) => `/alerts/${id(alertId)}/mute`,
  alertTicket: (alertId: string) => `/alerts/${id(alertId)}/ticket`,

  alertRules: "/alert-rules",
  alertRule: (ruleId: string) => `/alert-rules/${id(ruleId)}`,

  notificationSettings: "/notification-settings",
  notificationTest: "/notification-settings/test",

  actions: "/actions",
  actionCancel: (actionId: string) => `/actions/${id(actionId)}/cancel`,
  actionRetry: (actionId: string) => `/actions/${id(actionId)}/retry`,

  firmware: "/firmware",
  firmwareVersion: (version: string) => `/firmware/${id(version)}`,

  dbcFiles: "/dbc-files",
  dbcStats: "/dbc-files/stats",
  dbcFile: (file: string) => `/dbc-files/${id(file)}`,
  canMessages: "/can-messages",

  workspace: "/workspace",
  settings,
  settingsList,
  settingsItem: (kind: keyof typeof settings, itemId: string) => `${settingsList(kind)}/${id(itemId)}`,
  apiKeys: "/api-keys",
  apiKey: (keyId: string) => `/api-keys/${id(keyId)}`,
};
