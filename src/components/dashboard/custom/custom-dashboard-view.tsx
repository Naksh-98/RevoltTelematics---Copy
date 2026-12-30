"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmDelete } from "@/components/ui/confirm-delete";
import { primaryButton, secondaryButton } from "@/components/ui/form-styles";
import { Icon } from "@/components/ui/icon";
import { ItemForm, type Values } from "@/components/ui/item-form";
import { useToast } from "@/components/ui/toast";
import { useApiAction } from "@/hooks/use-api-action";
import { useQueryParams } from "@/hooks/use-query-params";
import { useTransientState } from "@/hooks/use-transient-state";
import { metadataLabel } from "@/lib/device-metadata";
import { createDashboard, deleteDashboard, updateDashboard } from "@/server-actions/dashboards";
import type { CustomDashboard, DashboardData, DashboardInput, DashboardKind, Panel } from "@/types/dashboard";
import { DashboardControls } from "../dashboard-controls";
import { fromSettingsValues, settingsFields, toSettingsValues } from "../dashboard-fields";
import { DashboardSwitcher } from "../dashboard-switcher";
import { DeviceSelect, MetadataFilters, type MetadataFilter } from "./device-select";
import { HistoryDialog } from "./history-dialog";
import { PanelCard } from "./panel-card";
import { PanelEditor } from "./panel-editor";

type Props = {
  dashboard: CustomDashboard;
  dashboards: { id: string; name: string; kind: DashboardKind }[];
  roles: { id: string; name: string }[];
  filters: MetadataFilter[];
  data: DashboardData;
};

type Dialog = { type: "add" | "settings" | "clone" | "delete" | "history" } | { type: "edit-panel" | "delete-panel"; panel: Panel } | null;

const toolButton = `${secondaryButton} inline-flex items-center gap-1.5`;

export function CustomDashboardView({ dashboard, dashboards, roles, filters, data }: Props) {
  const router = useRouter();
  const run = useApiAction();
  const toast = useToast();
  const { setParams } = useQueryParams();
  const [editing, setEditing] = useState(false);
  const [dialog, setDialog] = useTransientState<Dialog>(null);
  const { id, panels, kind, canEdit } = dashboard;
  const { deviceId, timezone } = data;
  const isFleet = kind === "fleet";
  const close = () => setDialog(null);
  const deviceQuery = deviceId ? `?device=${encodeURIComponent(deviceId)}` : "";
  const device = data.devices.find((d) => d.id === deviceId);
  const links = dashboard.links.flatMap((link) => dashboards.find((d) => d.id === link) ?? []);

  /** Every change is saved straight away; the page then reloads its data. */
  const save = async (patch: Partial<DashboardInput>, message: string) => {
    const result = await run("save-dashboard", () => updateDashboard(id, patch));
    if (!result.ok) return;
    close();
    toast(message);
  };

  const savePanel = (panel: Panel) =>
    panel.id
      ? save({ panels: panels.map((p) => (p.id === panel.id ? panel : p)) }, "Panel saved")
      : save({ panels: [...panels, { ...panel, id: crypto.randomUUID() }] }, "Panel added");

  const move = (index: number, by: -1 | 1) => {
    const next = [...panels];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    save({ panels: next }, "Panel moved");
  };

  const clonePanel = (index: number) => {
    const copy = { ...panels[index], id: crypto.randomUUID(), title: `${panels[index].title} (copy)` };
    save({ panels: panels.toSpliced(index + 1, 0, copy) }, "Panel cloned");
  };

  const clone = async (values: Values) => {
    const { id: _id, canEdit: _canEdit, ...input } = dashboard;
    const result = await run("clone-dashboard", () => createDashboard({ ...input, ...fromSettingsValues(values) }));
    if (result.ok) router.push(`/dashboard/${result.data.id}${deviceQuery}`);
  };

  const remove = async () => {
    const result = await run("delete-dashboard", () => deleteDashboard(id));
    if (!result.ok) return close();
    toast(`Deleted ${dashboard.name}`);
    router.replace(`/dashboard${deviceQuery}`);
  };

  const formFields = settingsFields(
    dashboard,
    dashboards.filter((d) => d.id !== id).map((d) => ({ value: d.id, label: d.name })),
    roles.map((r) => ({ value: r.id, label: r.name })),
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 md:p-8">
      <DashboardSwitcher dashboards={dashboards} deviceId={deviceId} currentId={id} />

      <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-sky-100 bg-sky-50 text-sky-600">
              <Icon name={isFleet ? "hub" : "moped"} className="text-[26px]" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-base font-bold tracking-tight break-words text-slate-900 md:text-lg">{dashboard.name}</h1>
                {isFleet && <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">Fleet</span>}
                {!canEdit && <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">View only</span>}
              </div>
              {dashboard.description && <p className="mt-0.5 text-xs break-words text-slate-500">{dashboard.description}</p>}
              {device && dashboard.showMetadata.length > 0 && (
                <p className="mt-0.5 font-mono text-xs break-words text-slate-500">{dashboard.showMetadata.map((key) => `${metadataLabel(key)}: ${device.meta[key] ?? "—"}`).join(" • ")}</p>
              )}
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {canEdit && (
              <button type="button" onClick={() => setDialog({ type: "add" })} className={toolButton}>
                <Icon name="add" className="text-[16px]" /> Add Panel
              </button>
            )}
            {canEdit && panels.length > 0 && (
              <button type="button" aria-pressed={editing} onClick={() => setEditing((v) => !v)} className={toolButton}>
                <Icon name={editing ? "check" : "edit"} className="text-[16px]" /> {editing ? "Done" : "Edit Panels"}
              </button>
            )}
            {panels.length > 0 && (
              <Link href={`/dashboard/${id}/compare${deviceQuery}`} aria-label="Compare" title="Compare" className={iconButton}>
                <Icon name="compare" className="text-[17px]" />
              </Link>
            )}
            {canEdit && <IconButton icon="history" label="Version history" onClick={() => setDialog({ type: "history" })} />}
            {canEdit && <IconButton icon="settings" label="Dashboard settings" onClick={() => setDialog({ type: "settings" })} />}
            <IconButton icon="content_copy" label="Clone dashboard" onClick={() => setDialog({ type: "clone" })} />
            {canEdit && <IconButton icon="delete" label="Delete dashboard" onClick={() => setDialog({ type: "delete" })} />}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center gap-3">
            {!isFleet && <DeviceSelect devices={data.devices} deviceId={deviceId} />}
            <MetadataFilters filters={filters} />
          </div>
          <DashboardControls
            key={dashboard.refreshSeconds}
            range={data.range}
            hideRange={dashboard.lockRange}
            custom={{ timezone, saved: dashboard.savedRanges, onSave: canEdit ? (savedRanges) => save({ savedRanges }, "Saved ranges updated") : undefined }}
            initialPollMs={dashboard.refreshSeconds * 1000}
          />
        </div>
        {links.length > 0 && (
          <nav aria-label="Linked dashboards" className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
            {links.map((link) => (
              <a key={link.id} href={`/dashboard/${link.id}${deviceQuery}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-sky-50 hover:text-sky-700">
                {link.name}
                <Icon name="open_in_new" className="text-[14px]" />
              </a>
            ))}
          </nav>
        )}
      </section>

      {panels.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <Icon name="dashboard_customize" className="text-[32px] text-slate-400" />
          <p className="text-sm font-semibold text-slate-800">This dashboard is empty</p>
          {canEdit && (
            <button type="button" onClick={() => setDialog({ type: "add" })} className={primaryButton}>
              Add First Panel
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {panels.map((panel, i) => (
            <PanelCard
              key={panel.id}
              panel={panel}
              data={data}
              onPickRange={dashboard.lockRange ? undefined : (range) => setParams({ range })}
              edit={
                editing && canEdit
                  ? {
                      isFirst: i === 0,
                      isLast: i === panels.length - 1,
                      onMove: (by) => move(i, by),
                      onEdit: () => setDialog({ type: "edit-panel", panel }),
                      onClone: () => clonePanel(i),
                      onDelete: () => setDialog({ type: "delete-panel", panel }),
                    }
                  : undefined
              }
            />
          ))}
        </div>
      )}

      {dialog?.type === "add" && <PanelEditor kind={kind} fields={data.fields} onClose={close} onSave={savePanel} />}
      {dialog?.type === "edit-panel" && <PanelEditor panel={dialog.panel} kind={kind} fields={data.fields} onClose={close} onSave={savePanel} />}
      {dialog?.type === "delete-panel" && (
        <ConfirmDelete
          title={`Delete ${dialog.panel.title}?`}
          text="The panel is removed for everyone who uses this dashboard. No vehicle data is deleted."
          confirmLabel="Delete Panel"
          onClose={close}
          onConfirm={() => save({ panels: panels.filter((p) => p.id !== dialog.panel.id) }, "Panel deleted")}
        />
      )}
      {dialog?.type === "history" && <HistoryDialog dashboardId={id} timezone={timezone} onClose={close} />}
      {dialog?.type === "settings" && (
        <ItemForm
          title="Dashboard Settings"
          subtitle="These apply to everyone who opens this dashboard."
          submitLabel="Save Changes"
          fields={formFields}
          initial={toSettingsValues(dashboard)}
          onClose={close}
          onSubmit={(values) => save(fromSettingsValues(values), "Dashboard saved")}
        />
      )}
      {dialog?.type === "clone" && (
        <ItemForm
          title="Clone Dashboard"
          subtitle="Makes a copy with the same panels."
          submitLabel="Create Copy"
          fields={formFields}
          initial={{ ...toSettingsValues(dashboard), name: `Copy of ${dashboard.name}` }}
          onClose={close}
          onSubmit={clone}
        />
      )}
      {dialog?.type === "delete" && (
        <ConfirmDelete
          title={`Delete ${dashboard.name}?`}
          text="The dashboard, its panels and its history are removed for everyone. No vehicle data is deleted. This cannot be undone."
          confirmLabel="Delete Dashboard"
          typeToConfirm={dashboard.name}
          onClose={close}
          onConfirm={remove}
        />
      )}
    </div>
  );
}

const iconButton = "flex size-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-800";

function IconButton({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={iconButton}>
      <Icon name={icon} className="text-[17px]" />
    </button>
  );
}
