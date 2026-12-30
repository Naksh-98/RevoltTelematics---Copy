"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import { useApiAction } from "@/hooks/use-api-action";
import { useServerState } from "@/hooks/use-server-state";
import { useTransientState } from "@/hooks/use-transient-state";
import { acknowledgeAlert, createRule, createTicket, deleteRule, muteAlert, testNotification, updateRule } from "@/server-actions/alerts";
import { categoryFilters } from "@/lib/constants/alerts";
import type { Alert, AlertCategory, AlertMetricsData, NotificationSettingsData, Rule, RuleInput, RuleList, Severity } from "@/types/alerts";
import { AlertCard } from "./alert-card";
import { AlertMetrics } from "./alert-metrics";
import { NotificationSettings } from "./notification-settings";
import { RuleModal } from "./rule-modal";
import { RulesTable } from "./rules-table";

type Tab = "dashboard" | "rules" | "settings";

/** The open tab lives in the URL (?tab=), so other pages can link to it. */
function useTab() {
  const param = useSearchParams().get("tab");
  const tab: Tab = param === "rules" || param === "settings" ? param : "dashboard";
  const setTab = (next: Tab) => window.history.replaceState(null, "", next === "dashboard" ? "/alerts" : `/alerts?tab=${next}`);
  return [tab, setTab] as const;
}

type Props = { alerts: Alert[]; metrics: AlertMetricsData; rules: RuleList; notifications: NotificationSettingsData };

export function AlertsView({ alerts: serverAlerts, metrics, rules: serverRules, notifications }: Props) {
  const toast = useToast();
  const router = useRouter();
  const run = useApiAction();
  const [tab, setTab] = useTab();
  const [category, setCategory] = useState<AlertCategory | "all">("all");
  const [query, setQuery] = useState("");
  const [alerts, setAlerts] = useServerState(serverAlerts);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [severity, setSeverity] = useState<Severity | "all">("all");
  const [hideResolved, setHideResolved] = useState(false);
  const [muteNonCritical, setMuteNonCritical] = useState(false);
  const [{ items: rules, compiledCount }, setRules] = useServerState(serverRules);
  const [modal, setModal] = useTransientState<{ open: boolean; editing: Rule | null; key: number }>({ open: false, editing: null, key: 0 });

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return alerts.filter((a) => {
      if (category !== "all" && a.category !== category) return false;
      if (severity !== "all" && a.severity !== severity) return false;
      if (hideResolved && a.state.resolved) return false;
      if (muteNonCritical && a.severity !== "Critical") return false;
      if (q && ![a.vehicle, a.vin, a.imei ?? "", a.title, a.tag].some((v) => v.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [alerts, category, query, severity, hideResolved, muteNonCritical]);

  const replaceAlert = (next: Alert) => setAlerts((prev) => prev.map((x) => (x.id === next.id ? next : x)));

  const onAlertAction = async (action: string, a: Alert) => {
    switch (action) {
      case "dashboard":
        router.push(`/dashboard?device=${encodeURIComponent(a.vehicle)}`);
        break;
      case "ack": {
        const result = await run(`ack:${a.id}`, () => acknowledgeAlert(a.id));
        if (!result.ok) return;
        replaceAlert(result.data);
        toast(`${a.id} acknowledged`, "done_all");
        break;
      }
      case "mute": {
        const result = await run(`mute:${a.id}`, () => muteAlert(a.id, a.muted ? 0 : 60));
        if (!result.ok) return;
        replaceAlert(result.data);
        toast(a.muted ? `${a.id} unmuted` : `${a.id} muted for 1 hour`, "timer");
        break;
      }
      case "ticket": {
        const result = await run(`ticket:${a.id}`, () => createTicket(a.id));
        if (result.ok) toast(`Service ticket ${result.data.ticketId} created for VIN ${a.vin}`, "support_agent");
        break;
      }
      case "log":
        toast(`Opening incident log for ${a.id}`, "receipt_long");
        break;
      case "map":
        toast(`Pinned ${a.vin} on live map`, "location_on");
        break;
      case "reroute":
        toast(`Reroute instruction pushed to ${a.vin}`, "navigation");
        break;
    }
  };

  const openCreate = () => setModal((m) => ({ open: true, editing: null, key: m.key + 1 }));
  const openEdit = (rule: Rule) => setModal((m) => ({ open: true, editing: rule, key: m.key + 1 }));
  const closeModal = () => setModal((m) => ({ ...m, open: false }));

  const saveRule = async ({ id, ...input }: RuleInput & { id?: string }) => {
    const result = await run("save-rule", () => (id ? updateRule(id, input) : createRule(input)));
    if (!result.ok) return;
    const rule = result.data;
    if (id) {
      setRules((prev) => ({ ...prev, items: prev.items.map((x) => (x.id === id ? rule : x)) }));
      toast(`Rule ${id} updated and redeployed`, "check_circle");
    } else {
      setRules((prev) => ({ items: [...prev.items, rule], compiledCount: prev.compiledCount + 1 }));
      toast(`Rule ${rule.id} compiled and deployed to fleet`, "check_circle");
    }
    closeModal();
    setTab("rules");
  };

  const toggleRule = async (rule: Rule) => {
    const result = await run(`rule:${rule.id}`, () => updateRule(rule.id, { enabled: !rule.enabled }));
    if (!result.ok) return;
    setRules((prev) => ({ ...prev, items: prev.items.map((r) => (r.id === rule.id ? result.data : r)) }));
    toast(`${rule.name} ${rule.enabled ? "disabled" : "enabled"}`, rule.enabled ? "toggle_off" : "toggle_on");
  };

  const removeRule = async (id: string) => {
    const result = await run(`rule:${id}`, () => deleteRule(id));
    if (!result.ok) return;
    setRules((prev) => ({ items: prev.items.filter((r) => r.id !== id), compiledCount: prev.compiledCount - 1 }));
    toast(`Rule ${id} removed`, "delete");
  };

  const sendTest = async (name: string) => {
    const result = await run(`test:${name}`, () => testNotification(name));
    if (result.ok) toast(`Test notification sent via ${name}`, "send");
  };

  const rulesTable = <RulesTable rules={rules} compiledCount={compiledCount} onEdit={openEdit} onToggle={toggleRule} onDelete={removeRule} />;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6 md:p-8">
      {/* Title + actions */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-surface-container px-2 py-0.5 font-label-sm text-label-sm tracking-wider text-primary uppercase">Diagnostics &amp; Security</span>
            <span className="text-outline-variant">•</span>
            <span className="text-body-sm text-on-surface-variant">Live Dispatch Stream</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg tracking-tight text-on-surface">Alerts &amp; Automated Diagnostics</h1>
          <p className="max-w-2xl text-body-md text-on-surface-variant">Real-time telemetry event monitoring, rule triggers, and notification routing across all vehicle nodes.</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <button
            type="button"
            aria-expanded={filtersOpen}
            onClick={() => {
              setTab("dashboard");
              setFiltersOpen((v) => tab !== "dashboard" || !v);
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 font-label-md text-label-md shadow-sm transition-all ${
              filtersOpen && tab === "dashboard" ? "bg-primary-fixed text-primary" : "bg-surface-container-lowest text-on-surface hover:bg-surface-container"
            }`}
          >
            <Icon name="tune" className="text-[16px]" /> Filter Logs
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 font-label-md text-label-md text-on-primary shadow-sm transition-all hover:bg-primary-container hover:shadow-md"
          >
            <Icon name="add_alert" className="text-[16px]" /> Create Alert Rule
          </button>
        </div>
      </div>

      {/* Tabs */}
      <nav className="flex w-fit max-w-full flex-wrap items-center gap-2 rounded-2xl bg-surface-container p-1.5">
        <TabButton active={tab === "dashboard"} onClick={() => setTab("dashboard")} icon="warning" count={metrics.active.total}>
          Alerts Dashboard
        </TabButton>
        <TabButton active={tab === "rules"} onClick={() => setTab("rules")} icon="rule_settings" count={rules.length}>
          Alert Rules &amp; Triggers
        </TabButton>
        <TabButton active={tab === "settings"} onClick={() => setTab("settings")} icon="hub">
          Notification Integrations
        </TabButton>
      </nav>

      {tab === "dashboard" && (
        <>
          <AlertMetrics metrics={metrics} />

          <section className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 rounded-2xl bg-surface-container-lowest p-4 shadow-sm">
              <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
                <div className="flex flex-wrap items-center gap-2">
                  {categoryFilters.map((c) => {
                    const active = c.key === category;
                    return (
                      <button
                        key={c.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setCategory(c.key)}
                        className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-label-md text-label-md transition-all ${
                          active ? "bg-primary text-on-primary shadow-sm" : "bg-surface-container text-on-surface hover:bg-surface-container-high"
                        }`}
                      >
                        {c.dot && <span className={`h-2 w-2 rounded-full ${c.dot}`} />}
                        {c.label}
                        <span className={`font-metric-mono text-[12px] ${active ? "opacity-80" : "text-on-surface-variant"}`}>({metrics.categoryCounts[c.key]})</span>
                      </button>
                    );
                  })}
                </div>
                <div className="relative w-full xl:w-72">
                  <Icon name="search" className="absolute top-2.5 left-3 text-[16px] text-outline" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by device, IMEI, VIN, or rule..."
                    className="h-9 w-full rounded-xl bg-surface-container-low pr-4 pl-9 text-body-sm text-on-surface placeholder:text-outline focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
              </div>
              {filtersOpen && (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-surface-container pt-3 text-body-sm text-on-surface">
                  <label className="flex items-center gap-2">
                    <span className="text-on-surface-variant">Severity</span>
                    <select
                      value={severity}
                      onChange={(e) => setSeverity(e.target.value as Severity | "all")}
                      className="h-8 rounded-lg bg-surface-container-low px-2 focus:ring-1 focus:ring-primary focus:outline-none"
                    >
                      <option value="all">All</option>
                      <option>Critical</option>
                      <option>Warning</option>
                      <option>Info</option>
                    </select>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input type="checkbox" checked={hideResolved} onChange={(e) => setHideResolved(e.target.checked)} className="accent-primary" />
                    Hide resolved
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={muteNonCritical}
                      onChange={(e) => {
                        setMuteNonCritical(e.target.checked);
                        toast(e.target.checked ? "Non-critical alerts muted for 1h" : "Non-critical alerts unmuted", "notifications_paused");
                      }}
                      className="accent-primary"
                    />
                    Mute non-critical (1h)
                  </label>
                  <button type="button" onClick={() => router.refresh()} className="flex items-center gap-1 font-medium text-primary hover:underline">
                    <Icon name="refresh" className="text-[16px]" /> Refresh stream
                  </button>
                </div>
              )}
            </div>

            {visible.length === 0 ? (
              <div className="rounded-2xl bg-surface-container-lowest p-6 text-center text-body-md text-on-surface-variant shadow-sm">No alerts match the current filters.</div>
            ) : (
              visible.map((a) => <AlertCard key={a.id} alert={a} acknowledged={Boolean(a.acknowledged)} muted={Boolean(a.muted)} onAction={onAlertAction} />)
            )}
          </section>

          {rulesTable}
        </>
      )}

      {tab === "rules" && rulesTable}

      {tab === "settings" && <NotificationSettings settings={notifications} onTest={sendTest} />}

      <RuleModal key={modal.key} open={modal.open} editing={modal.editing} onClose={closeModal} onSave={saveRule} />
    </div>
  );
}

function TabButton({ active, onClick, icon, count, children }: { active: boolean; onClick: () => void; icon: string; count?: number; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-2 rounded-xl px-4 py-2 font-label-md text-label-md transition-all ${
        active ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
      }`}
    >
      <Icon name={icon} className="text-[18px]" />
      {children}
      {count !== undefined && <span className={`rounded-full px-1.5 font-metric-mono text-[10px] ${active ? "bg-primary text-on-primary" : "bg-surface-container-high text-on-surface"}`}>{count}</span>}
    </button>
  );
}
