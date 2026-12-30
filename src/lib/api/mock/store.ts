import "server-only";
import { dbcFromMessages } from "@/lib/dbc";
import type { Alert, Rule } from "@/types/alerts";
import type { Firmware, FleetAction } from "@/types/actions";
import type { DashboardVersion } from "@/types/dashboard";
import type { DbcProfile } from "@/types/dbc";
import type { Device } from "@/types/devices";
import type { ApiKey, MetadataField, Role, SessionType, Stream, WorkspaceSettings, WorkspaceUser } from "@/types/settings";
import { actions, firmware } from "./data/actions";
import { alerts, rules } from "./data/alerts";
import { canMessages, dbcProfiles } from "./data/dbc";
import { devices } from "./data/devices";
import * as settings from "./data/settings";
import { dashboards, type StoredDashboard } from "./data/dashboards";

type Store = {
  devices: Device[];
  alerts: Alert[];
  rules: Rule[];
  actions: FleetAction[];
  firmware: Firmware[];
  dbcFiles: DbcProfile[];
  dashboards: StoredDashboard[];
  /** By dashboard id, newest first. */
  dashboardVersions: Record<string, DashboardVersion[]>;
  workspace: WorkspaceSettings;
  users: WorkspaceUser[];
  roles: Omit<Role, "userCount">[];
  streams: Stream[];
  metadata: MetadataField[];
  sessionTypes: SessionType[];
  apiKeys: ApiKey[];
};

const seed = (): Store =>
  structuredClone({
    devices,
    alerts,
    rules,
    actions,
    firmware,
    dbcFiles: dbcProfiles.map((p) => ({ ...p, source: dbcFromMessages(p.version, canMessages), isSample: true })),
    dashboards,
    dashboardVersions: {},
    workspace: settings.workspace,
    users: settings.users,
    roles: settings.roles,
    streams: settings.streams,
    metadata: settings.metadataFields,
    sessionTypes: settings.sessionTypes,
    apiKeys: settings.apiKeys(),
  });

// On globalThis so edits survive hot reload in `next dev`. Lost when the server restarts.
const holder = globalThis as typeof globalThis & { __mockStore?: Partial<Store> };
// Spread over a fresh seed so a list added while `next dev` is running is not missing.
export const store: Store = { ...seed(), ...holder.__mockStore };
holder.__mockStore = store;
