import "server-only";
import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { VehicleTelemetry, TimeRange } from "@/types/dashboard";
import type { CommandReceipt, Device, DeviceCommand, DeviceList, DeviceSummary, NewDeviceInput } from "@/types/devices";

export const getDevices = () => api.get<DeviceList>(endpoints.devices);
export const getDeviceSummary = () => api.get<DeviceSummary>(endpoints.deviceSummary);
export const getTelemetry = (deviceId: string, range: TimeRange) => api.get<VehicleTelemetry>(endpoints.deviceTelemetry(deviceId), { range });

export const createDevice = (input: NewDeviceInput) => api.post<Device>(endpoints.devices, input);
export const sendCommand = (command: DeviceCommand, deviceIds: string[]) => api.post<CommandReceipt>(endpoints.deviceCommands, { command, deviceIds });
