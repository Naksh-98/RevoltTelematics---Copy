"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import { useApiAction } from "@/hooks/use-api-action";
import { useServerState } from "@/hooks/use-server-state";
import { useTransientState } from "@/hooks/use-transient-state";
import { cancelAction, retryAction, scheduleAction } from "@/server-actions/fleet-actions";
import type { ActionsOverview, Firmware, FleetAction, NodeState, ScheduleInput } from "@/types/actions";
import { LogsModal, PayloadModal, RawFrameModal, ScheduleActionModal } from "./action-modals";
import { ExecutionBanner } from "./execution-banner";
import { ExecutionRegistry } from "./execution-registry";
import { FirmwareInventory } from "./firmware-inventory";
import { NodeMatrix, type NodeFilter } from "./node-matrix";

/** Shown while the fleet has no executions yet. */
const NO_ACTION: FleetAction = {
  id: "—",
  type: "",
  triggeredAt: "",
  triggeredBy: "",
  scope: 0,
  scopeUnit: "devices",
  completed: 0,
  inProgress: 0,
  failed: 0,
  status: "Queued",
};

type Tab = "actions" | "inventory";

type Props = { overview: ActionsOverview; firmware: Firmware[] };

export function ActionsView({ overview, firmware: serverFirmware }: Props) {
  const toast = useToast();
  const router = useRouter();
  const run = useApiAction();
  const execution = overview.active;
  const bannerId = execution?.id ?? overview.items[0]?.id ?? "";
  const [tab, setTab] = useState<Tab>("actions");
  const [actions, setActions] = useServerState(overview.items);
  const [firmware, setFirmware] = useServerState(serverFirmware);
  const [selectedId, setSelectedId] = useState(bannerId);
  const [nodeFilter, setNodeFilter] = useState<NodeFilter>("ALL");
  const [failureFocus, setFailureFocus] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useTransientState(false);
  const [payloadOpen, setPayloadOpen] = useTransientState(false);
  const [logsFor, setLogsFor] = useTransientState<string | null>(null);
  const [rawFor, setRawFor] = useTransientState<string | null>(null);
  const uploadRef = useRef<HTMLDivElement>(null);

  const active = actions.find((a) => a.id === bannerId) ?? actions[0] ?? NO_ACTION;
  const selected = actions.find((a) => a.id === selectedId) ?? active;

  const nodes = useMemo(() => {
    const all = overview.nodesByAction[selected.id] ?? [];
    return all.filter((n) => {
      if (failureFocus) return n.state === "Failed" && overview.failureCategory[n.imei] === failureFocus;
      return nodeFilter === "ALL" || n.state === nodeFilter;
    });
  }, [overview, selected.id, nodeFilter, failureFocus]);

  const counts = useMemo(() => {
    if (selected.id === bannerId) return overview.stateCounts;
    const c = { ALL: selected.scope, Completed: selected.completed, Downloading: 0, Flashing: 0, Verification: 0, Failed: selected.failed };
    return c as Record<NodeState | "ALL", number>;
  }, [overview, bannerId, selected]);

  const selectRow = (id: string) => {
    setSelectedId(id);
    setNodeFilter("ALL");
    setFailureFocus(null);
    toast(`Drill-down updated for ${id}`, "info");
  };

  const inspectFailure = (key: string, label: string) => {
    setSelectedId(bannerId);
    setFailureFocus(key);
    setNodeFilter("Failed");
    toast(`Filtered inspection for ${label} failure cases`, "warning");
  };

  const schedule = async (input: ScheduleInput) => {
    const result = await run("schedule", () => scheduleAction(input));
    if (!result.ok) return;
    const created = result.data;
    setActions((prev) => [created, ...prev]);
    setScheduleOpen(false);
    setTab("actions");
    toast(`${created.id} scheduled and queued across ${created.scope.toLocaleString("en-US")} ${created.scopeUnit}`, "check_circle");
  };

  const cancel = async (id: string) => {
    const wasQueued = actions.find((a) => a.id === id)?.status === "Queued";
    const result = await run(`action:${id}`, () => cancelAction(id));
    if (!result.ok) return;
    // A queued action never started, so it leaves the list.
    setActions((prev) => (wasQueued ? prev.filter((a) => a.id !== id) : prev.map((a) => (a.id === id ? result.data : a))));
    if (selectedId === id) setSelectedId(bannerId);
    toast(`Remaining queue suspended for ${id}`, "cancel");
  };

  const retryFailed = async (id: string) => {
    const failed = actions.find((a) => a.id === id)?.failed ?? 0;
    const result = await run(`action:${id}`, () => retryAction(id));
    if (!result.ok) return;
    setActions((prev) => prev.map((a) => (a.id === id ? result.data : a)));
    toast(`Retry dispatched to ${failed} failed devices on ${id}`, "restart_alt");
  };

  const downloadCsv = () => {
    const header = "imei,tag,updated_at,state,code,progress";
    const rows = (overview.nodesByAction[active.id] ?? []).map((n) => [n.imei, n.tag, n.updatedAt, n.state, n.code, n.progress].join(","));
    const url = URL.createObjectURL(new Blob([[header, ...rows].join("\n")], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: `${active.id}-FleetMetrics.csv` }).click();
    URL.revokeObjectURL(url);
    toast(`Generating CSV report: ${active.id}-FleetMetrics.csv`, "download");
  };

  const copyPayload = async (json: string) => {
    try {
      await navigator.clipboard.writeText(json);
      toast("Raw JSON payload copied to clipboard", "content_copy");
    } catch {
      toast("Clipboard unavailable in this browser context", "error");
    }
  };

  const goToUpload = () => {
    setTab("inventory");
    setTimeout(() => uploadRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  const liveCount = actions.filter((a) => a.status === "In Progress" || a.status === "Queued").length;

  return (
    <div className="flex w-full flex-col gap-space-lg px-4 py-space-lg md:px-space-xl">
      {/* Sub-nav tabs */}
      <div className="flex flex-wrap items-center gap-1 self-start rounded-xl bg-surface-container-low p-1 shadow-sm">
        <TabButton active={tab === "actions"} onClick={() => setTab("actions")} icon="bolt" badge={`${liveCount} Live`}>
          Action Details (Active Executions)
        </TabButton>
        <TabButton active={tab === "inventory"} onClick={() => setTab("inventory")} icon="memory" badge={`${firmware.length} Binaries`}>
          Firmware Inventory
        </TabButton>
        <TabButton active={false} onClick={() => setScheduleOpen(true)} icon="add_circle">
          New Action
        </TabButton>
        <TabButton active={false} onClick={() => toast("Opening Telemetry System Settings Drawer", "tune")} icon="tune">
          Action Settings
        </TabButton>
      </div>

      <div className="flex flex-wrap items-center gap-space-sm">
        <button
          type="button"
          onClick={() => setScheduleOpen(true)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-label-lg text-label-lg text-on-primary shadow-sm transition-colors hover:bg-primary-container"
        >
          <Icon name="schedule_send" className="text-[18px]" /> Schedule New Action
        </button>
        <button
          type="button"
          onClick={goToUpload}
          className="flex items-center gap-2 rounded-lg bg-surface-container-lowest px-4 py-2.5 font-label-lg text-label-lg text-on-surface shadow-sm transition-colors hover:bg-surface-container"
        >
          <Icon name="cloud_upload" className="text-[18px] text-primary" /> Upload Firmware Binary
        </button>
      </div>

      {tab === "actions" ? (
        <>
          {execution && <ExecutionBanner
            action={active}
            execution={execution}
            detailsOpen={detailsOpen}
            onToggleDetails={() => setDetailsOpen((v) => !v)}
            onViewPayload={() => setPayloadOpen(true)}
            onDownloadCsv={downloadCsv}
            onInspectFailure={inspectFailure}
          />}

          <section className="overflow-hidden rounded-2xl border border-outline-variant/30 bg-surface-container-lowest shadow-sm">
            <ExecutionRegistry
              actions={actions}
              selectedId={selected.id}
              onSelect={selectRow}
              onRefresh={() => router.refresh()}
              onViewPayload={() => setPayloadOpen(true)}
              onShowLogs={setLogsFor}
              onRetryFailed={retryFailed}
              onCancel={cancel}
            />
            <NodeMatrix
              actionId={selected.id}
              nodes={nodes}
              counts={counts}
              filter={nodeFilter}
              highlight={failureFocus}
              onFilter={(f) => {
                setFailureFocus(null);
                setNodeFilter(f);
              }}
              onRawPayload={setRawFor}
              onLogs={(imei) => setLogsFor(`IMEI-${imei}`)}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant/30 px-space-lg py-space-md text-body-sm text-on-surface-variant">
              <span>
                Showing {nodes.length} of {counts.ALL.toLocaleString("en-US")} telemetry records
              </span>
              <div className="flex items-center gap-2">
                <button type="button" className="rounded-lg px-3 py-1 hover:bg-surface-container">
                  Prev
                </button>
                <span className="font-metric-mono">Page 1 of {Math.max(1, Math.ceil(counts.ALL / 5))}</span>
                <button type="button" className="rounded-lg px-3 py-1 hover:bg-surface-container">
                  Next
                </button>
              </div>
            </div>
          </section>
        </>
      ) : (
        <FirmwareInventory rows={firmware} onChange={setFirmware} uploadRef={uploadRef} />
      )}

      <ScheduleActionModal open={scheduleOpen} scopes={overview.scopes} firmware={firmware} onClose={() => setScheduleOpen(false)} onSubmit={schedule} />
      <PayloadModal open={payloadOpen} payload={overview.payload} onClose={() => setPayloadOpen(false)} onCopy={copyPayload} />
      <LogsModal target={logsFor} log={overview.log} onClose={() => setLogsFor(null)} />
      <RawFrameModal imei={rawFor} onClose={() => setRawFor(null)} />
    </div>
  );
}

function TabButton({ active, onClick, icon, badge, children }: { active: boolean; onClick: () => void; icon: string; badge?: string; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-2 rounded-lg px-space-md py-1.5 font-label-lg text-label-lg transition-all ${
        active ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
      }`}
    >
      <Icon name={icon} className="text-[18px]" />
      {children}
      {badge && <span className="rounded-full bg-surface-container px-2 py-0.5 font-metric-mono text-[11px] text-on-surface-variant">{badge}</span>}
    </button>
  );
}
