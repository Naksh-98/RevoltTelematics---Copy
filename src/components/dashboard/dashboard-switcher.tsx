"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useRef } from "react";
import { primaryButton } from "@/components/ui/form-styles";
import { Icon } from "@/components/ui/icon";
import { ItemForm, type Values } from "@/components/ui/item-form";
import { useApiAction } from "@/hooks/use-api-action";
import { useDismiss } from "@/hooks/use-dismiss";
import { useTransientState } from "@/hooks/use-transient-state";
import { createDashboard } from "@/server-actions/dashboards";
import type { DashboardKind } from "@/types/dashboard";
import { newDashboard, newDashboardFields, newDashboardValues } from "./dashboard-fields";

const DEFAULT_NAME = "Vehicle Overview";

type Props = { dashboards: { id: string; name: string; kind: DashboardKind }[]; deviceId: string | null; currentId?: string };

/** Moves between the default dashboard and the custom ones, keeping the device. */
export function DashboardSwitcher({ dashboards, deviceId, currentId }: Props) {
  const router = useRouter();
  const run = useApiAction();
  const [open, setOpen] = useTransientState(false);
  const [creating, setCreating] = useTransientState(false);
  const root = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), [setOpen]);
  useDismiss(open, close, root);

  const href = (path: string) => (deviceId ? `${path}?device=${encodeURIComponent(deviceId)}` : path);
  const current = dashboards.find((d) => d.id === currentId)?.name ?? DEFAULT_NAME;

  const create = async (values: Values) => {
    const result = await run("create-dashboard", () => createDashboard(newDashboard(values)));
    if (result.ok) router.push(href(`/dashboard/${result.data.id}`));
  };

  const item = (path: string, label: string, active: boolean, kind?: DashboardKind) => (
    <Link
      key={path}
      href={href(path)}
      onClick={close}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs transition-colors ${active ? "bg-sky-50 font-semibold text-sky-700" : "font-medium text-slate-700 hover:bg-slate-50"}`}
    >
      <Icon name={!kind ? "dashboard" : kind === "fleet" ? "hub" : "dashboard_customize"} className="text-[17px] text-slate-400" />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {kind !== "device" && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">{kind ? "Fleet" : "Default"}</span>}
    </Link>
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div ref={root} className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={`Switch dashboard, now ${current}`}
          className="flex max-w-72 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 shadow-xs hover:bg-slate-50"
        >
          <Icon name="dashboard" className="text-[17px] text-sky-600" />
          <span className="truncate">{current}</span>
          <Icon name="expand_more" className="text-[17px] text-slate-400" />
        </button>
        {open && (
          <nav aria-label="Dashboards" className="absolute top-full left-0 z-30 mt-2 max-h-80 w-72 space-y-0.5 overflow-y-auto rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xl">
            {item("/dashboard", DEFAULT_NAME, !currentId)}
            {dashboards.map((d) => item(`/dashboard/${d.id}`, d.name, d.id === currentId, d.kind))}
          </nav>
        )}
      </div>
      <button type="button" onClick={() => setCreating(true)} className={primaryButton}>
        <Icon name="add" className="text-[17px]" />
        New Dashboard
      </button>
      {creating && (
        <ItemForm
          title="New Dashboard"
          subtitle="Name it now, then add panels."
          submitLabel="Create Dashboard"
          fields={newDashboardFields}
          initial={newDashboardValues}
          onClose={() => setCreating(false)}
          onSubmit={create}
        />
      )}
    </div>
  );
}
