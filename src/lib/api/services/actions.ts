import "server-only";
import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { ActionsOverview, Firmware, FleetAction, ScheduleInput } from "@/types/actions";

export const getActions = () => api.get<ActionsOverview>(endpoints.actions);
export const getFirmware = () => api.get<Firmware[]>(endpoints.firmware);

export const scheduleAction = (input: ScheduleInput) => api.post<FleetAction>(endpoints.actions, input);
/** Returns the updated action. */
export const cancelAction = (id: string) => api.post<FleetAction>(endpoints.actionCancel(id));
export const retryAction = (id: string) => api.post<FleetAction>(endpoints.actionRetry(id));

/** Multipart fields: `file`, `version`, `hardware`, `notes`. */
export const uploadFirmware = (form: FormData) => api.post<Firmware>(endpoints.firmware, form);
export const setFirmwareEnabled = (version: string, enabled: boolean) => api.patch<Firmware>(endpoints.firmwareVersion(version), { enabled });
