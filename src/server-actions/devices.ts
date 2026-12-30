"use server";

// Browser-callable writes. Anyone can call these directly, so the backend must
// check the user and their permissions on every request.

import * as devices from "@/lib/api/services/devices";
import type { DeviceCommand, NewDeviceInput } from "@/types/devices";
import { toResult } from "./result";

export async function createDevice(input: NewDeviceInput) {
  return toResult(() => devices.createDevice(input));
}

export async function sendCommand(command: DeviceCommand, deviceIds: string[]) {
  return toResult(() => devices.sendCommand(command, deviceIds));
}
