import "server-only";
import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { CanMessageList, DbcProfile, DbcStat } from "@/types/dbc";

export const getDbcFiles = () => api.get<DbcProfile[]>(endpoints.dbcFiles);
export const getDbcStats = () => api.get<DbcStat[]>(endpoints.dbcStats);
export const getCanMessages = () => api.get<CanMessageList>(endpoints.canMessages);

export const createDbcFile = (profile: DbcProfile) => api.post<DbcProfile>(endpoints.dbcFiles, profile);
/** `file` is the current name; `profile.file` may be a new one. */
export const updateDbcFile = (file: string, profile: DbcProfile) => api.put<DbcProfile>(endpoints.dbcFile(file), profile);
export const deleteDbcFile = (file: string) => api.delete(endpoints.dbcFile(file));
