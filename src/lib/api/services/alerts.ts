import "server-only";
import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { Alert, AlertMetricsData, NotificationSettingsData, Rule, RuleInput, RuleList } from "@/types/alerts";

export const getAlerts = () => api.get<Alert[]>(endpoints.alerts);
export const getAlertMetrics = () => api.get<AlertMetricsData>(endpoints.alertMetrics);
export const getRules = () => api.get<RuleList>(endpoints.alertRules);
export const getNotificationSettings = () => api.get<NotificationSettingsData>(endpoints.notificationSettings);

export const acknowledgeAlert = (id: string) => api.post<Alert>(endpoints.alertAcknowledge(id));
export const muteAlert = (id: string, minutes: number) => api.put<Alert>(endpoints.alertMute(id), { minutes });
export const createTicket = (id: string) => api.post<{ ticketId: string }>(endpoints.alertTicket(id));

export const createRule = (input: RuleInput) => api.post<Rule>(endpoints.alertRules, input);
export const updateRule = (id: string, patch: Partial<Omit<Rule, "id">>) => api.patch<Rule>(endpoints.alertRule(id), patch);
export const deleteRule = (id: string) => api.delete(endpoints.alertRule(id));

export const testNotification = (name: string) => api.post<void>(endpoints.notificationTest, { name });
