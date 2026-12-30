"use server";

// Browser-callable writes. Anyone can call these directly, so the backend must
// check the user and their permissions on every request.

import * as actions from "@/lib/api/services/actions";
import type { ScheduleInput } from "@/types/actions";
import { toResult } from "./result";

export async function scheduleAction(input: ScheduleInput) {
  return toResult(() => actions.scheduleAction(input));
}

export async function cancelAction(id: string) {
  return toResult(() => actions.cancelAction(id));
}

export async function retryAction(id: string) {
  return toResult(() => actions.retryAction(id));
}

export async function uploadFirmware(form: FormData) {
  return toResult(() => actions.uploadFirmware(form));
}

export async function setFirmwareEnabled(version: string, enabled: boolean) {
  return toResult(() => actions.setFirmwareEnabled(version, enabled));
}
