import type { Metadata } from "next";
import { AlertsView } from "@/components/alerts/alerts-view";
import { getAlertMetrics, getAlerts, getNotificationSettings, getRules } from "@/lib/api/services/alerts";

export const metadata: Metadata = { title: "Alerts & Rules" };

export default async function AlertsPage() {
  const [alerts, metrics, rules, notifications] = await Promise.all([getAlerts(), getAlertMetrics(), getRules(), getNotificationSettings()]);
  return <AlertsView alerts={alerts} metrics={metrics} rules={rules} notifications={notifications} />;
}
