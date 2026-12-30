import "server-only";
import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { ApiKey, CreatedApiKey, MetadataField, Role, SessionType, SettingsInputs, SettingsKind, Stream, WorkspaceSettings, WorkspaceUser } from "@/types/settings";

export const getWorkspace = () => api.get<WorkspaceSettings>(endpoints.workspace);
export const updateWorkspace = (patch: Omit<WorkspaceSettings, "workspaceId">) => api.patch<WorkspaceSettings>(endpoints.workspace, patch);

export const getUsers = () => api.get<WorkspaceUser[]>(endpoints.settings.users);
export const getRoles = () => api.get<Role[]>(endpoints.settings.roles);
export const getStreams = () => api.get<Stream[]>(endpoints.settings.streams);
export const getMetadataFields = () => api.get<MetadataField[]>(endpoints.settings.metadata);
export const getSessionTypes = () => api.get<SessionType[]>(endpoints.settings.sessionTypes);

export const createItem = <K extends SettingsKind>(kind: K, input: SettingsInputs[K]) => api.post<void>(endpoints.settingsList(kind), input);
export const updateItem = <K extends SettingsKind>(kind: K, id: string, input: SettingsInputs[K]) => api.patch<void>(endpoints.settingsItem(kind, id), input);
export const deleteItem = (kind: SettingsKind, id: string) => api.delete(endpoints.settingsItem(kind, id));

export const getApiKeys = () => api.get<ApiKey[]>(endpoints.apiKeys);
export const createApiKey = (input: { name: string; scope: string }) => api.post<CreatedApiKey>(endpoints.apiKeys, input);
export const revokeApiKey = (id: string) => api.delete(endpoints.apiKey(id));
