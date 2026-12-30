export type Severity = "Critical" | "Warning" | "Info";

export type AlertCategory = "bms" | "geofence" | "controller" | "soc";

export type Metric = { label: string; value: string; note: string; tone: "error" | "secondary" | "on-surface" | "muted" };

export type Alert = {
  id: string;
  category: AlertCategory;
  severity: Severity;
  tag: string;
  icon: string;
  title: string;
  state: { label: string; resolved: boolean };
  vehicle: string;
  vin: string;
  imei?: string;
  facts: { label: string; value: string; danger?: boolean }[];
  triggeredAt: string;
  metrics: Metric[];
  dispatcher?: string;
  /** Geofence alerts show a small map and live-map actions. */
  map?: boolean;
  acknowledged?: boolean;
  muted?: boolean;
};

export type Rule = {
  id: string;
  name: string;
  expression: string;
  severity: Severity;
  channels: string[];
  enabled: boolean;
};

export type Integration = {
  name: string;
  description: string;
  icon: string | null;
  iconTone: string;
  status: "Active" | "Ready" | "Idle";
  field: { label: string; value: string; secret?: boolean };
  extra?: { label: string; value: string; tone: string };
};

export type AlertMetricsData = {
  active: { total: number; critical: number; warning: number; info: number };
  mtta: { value: string; change: string; bar: number };
  topRule: { name: string; condition: string; instances: number; bar: number };
  geofence: { value: string; note: string; bar: number };
  /** Fleet-wide counts for the filter chips. */
  categoryCounts: Record<AlertCategory | "all", number>;
};

export type RuleList = { items: Rule[]; compiledCount: number };
export type RuleInput = Omit<Rule, "id" | "enabled">;

export type ThrottlePolicy = { label: string; value: string; tone: string; note: string };
export type NotificationSettingsData = { integrations: Integration[]; throttlePolicies: ThrottlePolicy[] };
