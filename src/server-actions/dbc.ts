"use server";

// Browser-callable writes. Anyone can call these directly, so the backend must
// check the user and their permissions on every request.

import * as dbc from "@/lib/api/services/dbc";
import type { DbcProfile } from "@/types/dbc";
import { toResult } from "./result";

export async function createDbcFile(profile: DbcProfile) {
  return toResult(() => dbc.createDbcFile(profile));
}

export async function updateDbcFile(file: string, profile: DbcProfile) {
  return toResult(() => dbc.updateDbcFile(file, profile));
}

export async function deleteDbcFile(file: string) {
  return toResult(() => dbc.deleteDbcFile(file));
}
