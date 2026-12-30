export type ActionStatus = "In Progress" | "Success" | "Queued" | "Failed";

export type FleetAction = {
  id: string;
  type: string;
  triggeredAt: string;
  triggeredBy: string;
  scope: number;
  scopeUnit: "vehicles" | "devices";
  completed: number;
  inProgress: number;
  failed: number;
  status: ActionStatus;
};

export type NodeState = "Completed" | "Downloading" | "Flashing" | "Verification" | "Failed";

export type NodeRow = {
  imei: string;
  tag: string;
  updatedAt: string;
  state: NodeState;
  code: string;
  progress: number;
};

export type FirmwareStatus = "Active" | "Testing" | "Deprecated";

export type Firmware = {
  version: string;
  file: string;
  size: string;
  status: FirmwareStatus;
  createdAt: string;
  createdBy: string;
  sha256: string;
  enabled: boolean;
};

export type ActiveExecution = {
  id: string;
  title: string;
  targetScope: string;
  triggeredBy: string;
  triggeredAt: string;
  failureCases: { key: string; label: string; count: number; icon: string }[];
  flightDetails: { label: string; value: string; note: string; tone: string }[];
};

/** Everything the "Actions" tab shows about executions. */
export type ActionsOverview = {
  items: FleetAction[];
  /** The execution shown in the banner; null when nothing has run yet. */
  active: ActiveExecution | null;
  stateCounts: Record<NodeState | "ALL", number>;
  nodesByAction: Record<string, NodeRow[]>;
  /** Failure category key per failed node IMEI. */
  failureCategory: Record<string, string>;
  payload: Record<string, unknown>;
  log: string[];
  scopes: ActionScope[];
};

export type ActionScope = { id: string; label: string; count: number };

export type ScheduleInput = {
  type: string;
  scopeId: string;
  firmware: string;
  /** UTC "YYYY-MM-DDTHH:mm"; null runs as soon as possible. */
  startAt: string | null;
  throttle: number;
  autoAbort: boolean;
};
