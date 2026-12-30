export type WorkspaceSettings = {
  projectName: string;
  /** Assigned by the backend; read-only. */
  workspaceId: string;
  hardwareType: string;
  timezone: string;
  canRetentionDays: number;
  samplingHz: number;
  autoArchive: boolean;
};

export type WorkspaceUser = { id: string; name: string; email: string; roleId: string };

export type Role = { id: string; name: string; description: string; access: string; userCount: number };

export type Stream = {
  id: string;
  name: string;
  protocol: string;
  retentionDays: number;
  status: "Active" | "Paused";
  messagesPerSecond: number;
  description: string;
};

export type MetadataField = { id: string; key: string; type: string; description: string; required: boolean };

export type SessionType = {
  id: string;
  name: string;
  trigger: string;
  timeoutMinutes: number;
  /** What the timeout is counted from. */
  timeoutMode: "idle" | "post-trigger";
  logging: string;
};

/** `lastUsedAt` is an ISO time, or null if never used. The full key is only returned once, on creation. */
export type ApiKey = { id: string; name: string; prefix: string; scope: string; createdAt: string; lastUsedAt: string | null };
export type CreatedApiKey = { key: ApiKey; secret: string };

/** Lists that all support create, edit and delete the same way. */
export type SettingsInputs = {
  users: Omit<WorkspaceUser, "id">;
  roles: Omit<Role, "id" | "userCount">;
  streams: Omit<Stream, "id" | "messagesPerSecond">;
  metadata: Omit<MetadataField, "id">;
  sessionTypes: Omit<SessionType, "id">;
};
export type SettingsKind = keyof SettingsInputs;
