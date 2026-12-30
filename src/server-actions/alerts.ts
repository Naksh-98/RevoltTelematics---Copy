"use server";

// Browser-callable writes. Anyone can call these directly, so the backend must
// check the user and their permissions on every request.

import * as alerts from "@/lib/api/services/alerts";
import type { Rule, RuleInput } from "@/types/alerts";
import { toResult } from "./result";

export async function acknowledgeAlert(id: string) {
  return toResult(() => alerts.acknowledgeAlert(id));
}

/** `minutes` 0 unmutes. */
export async function muteAlert(id: string, minutes: number) {
  return toResult(() => alerts.muteAlert(id, minutes));
}

export async function createTicket(id: string) {
  return toResult(() => alerts.createTicket(id));
}

export async function createRule(input: RuleInput) {
  return toResult(() => alerts.createRule(input));
}

export async function updateRule(id: string, patch: Partial<Omit<Rule, "id">>) {
  return toResult(() => alerts.updateRule(id, patch));
}

export async function deleteRule(id: string) {
  return toResult(() => alerts.deleteRule(id));
}

export async function testNotification(name: string) {
  return toResult(() => alerts.testNotification(name));
}
