"use server";

// Browser-callable. Anyone can call these directly, so the backend must check
// the user and their permissions on every request.

import { refresh } from "next/cache";
import * as dashboards from "@/lib/api/services/dashboards";
import { getSessionTypes, getStreams } from "@/lib/api/services/settings";
import type { DashboardInput } from "@/types/dashboard";
import { toResult } from "./result";

export async function createDashboard(input: DashboardInput) {
  return toResult(() => dashboards.createDashboard(input));
}

export async function updateDashboard(id: string, patch: Partial<DashboardInput>) {
  return toResult(async () => {
    await dashboards.updateDashboard(id, patch);
    refresh();
  });
}

export async function deleteDashboard(id: string) {
  return toResult(() => dashboards.deleteDashboard(id));
}

export async function getVersions(id: string) {
  return toResult(() => dashboards.getVersions(id));
}

export async function renameVersion(id: string, versionId: string, label: string) {
  return toResult(() => dashboards.renameVersion(id, versionId, label));
}

export async function restoreVersion(id: string, versionId: string) {
  return toResult(async () => {
    await dashboards.restoreVersion(id, versionId);
    refresh();
  });
}

/** Choices the panel dialog needs only for some panel types. */
export async function getPanelChoices() {
  return toResult(async () => {
    const [streams, sessionTypes] = await Promise.all([getStreams(), getSessionTypes()]);
    return { streams: streams.map((s) => s.name), sessionTypes: sessionTypes.map((s) => ({ value: s.id, label: s.name })) };
  });
}
