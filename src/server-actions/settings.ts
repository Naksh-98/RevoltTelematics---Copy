"use server";

// Browser-callable writes. Anyone can call these directly, so the backend must
// check the user and their permissions on every request.

import { refresh } from "next/cache";
import * as settings from "@/lib/api/services/settings";
import type { SettingsInputs, SettingsKind, WorkspaceSettings } from "@/types/settings";
import { toResult } from "./result";

/** Runs the write, then reloads the page data so lists, counts and the header stay correct. */
function write<T>(call: () => Promise<T>) {
  return toResult(async () => {
    const data = await call();
    refresh();
    return data;
  });
}

export async function updateWorkspace(patch: Omit<WorkspaceSettings, "workspaceId">) {
  return write(() => settings.updateWorkspace(patch));
}

export async function saveItem<K extends SettingsKind>(kind: K, id: string | null, input: SettingsInputs[K]) {
  return write(() => (id === null ? settings.createItem(kind, input) : settings.updateItem(kind, id, input)));
}

export async function deleteItem(kind: SettingsKind, id: string) {
  return write(() => settings.deleteItem(kind, id));
}

export async function createApiKey(input: { name: string; scope: string }) {
  return write(() => settings.createApiKey(input));
}

export async function revokeApiKey(id: string) {
  return write(() => settings.revokeApiKey(id));
}
