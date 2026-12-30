"use client";

import { useEffect, useState } from "react";
import { field, secondaryButton } from "@/components/ui/form-styles";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { useApiAction } from "@/hooks/use-api-action";
import { timeFormatter } from "@/lib/time-range";
import { getVersions, renameVersion, restoreVersion } from "@/server-actions/dashboards";
import type { DashboardVersion } from "@/types/dashboard";

export function HistoryDialog({ dashboardId, timezone, onClose }: { dashboardId: string; timezone: string; onClose: () => void }) {
  const run = useApiAction();
  const toast = useToast();
  const [versions, setVersions] = useState<DashboardVersion[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const time = timeFormatter(timezone, { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" });

  useEffect(() => {
    let current = true;
    void run("versions", () => getVersions(dashboardId)).then((r) => {
      if (!current) return;
      if (r.ok) setVersions(r.data);
      else setFailed(true);
    });
    return () => {
      current = false;
    };
  }, [dashboardId, run]);

  const rename = async (version: DashboardVersion, label: string) => {
    if (label.trim() === version.label) return;
    const result = await run("rename-version", () => renameVersion(dashboardId, version.id, label));
    if (!result.ok) return;
    setVersions((all) => all && all.map((v) => (v.id === version.id ? result.data : v)));
    toast("Version renamed");
  };

  const restore = async (version: DashboardVersion) => {
    setBusy(true);
    const result = await run("restore-version", () => restoreVersion(dashboardId, version.id));
    setBusy(false);
    if (!result.ok) return;
    toast("Version restored");
    onClose();
  };

  return (
    <Modal open onClose={onClose} size="max-w-2xl" labelledBy="history-title">
      <div className="p-6">
        <h2 id="history-title" className="text-sm font-bold text-slate-900">
          Version History
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">Every change is kept. Restoring adds a new version, so you can always go back.</p>
        {versions === null ? (
          <p className="py-10 text-center text-xs text-slate-500">{failed ? "Could not load the history." : "Loading..."}</p>
        ) : (
          <ol className="mt-4 space-y-2.5">
            {versions.map((v, i) => (
              <li key={v.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    key={v.label}
                    defaultValue={v.label}
                    aria-label={`Name of version ${versions.length - i}`}
                    placeholder={`Version ${versions.length - i}`}
                    maxLength={60}
                    onBlur={(e) => rename(v, e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                    className={`${field} min-w-40 flex-1 font-semibold`}
                  />
                  <button type="button" onClick={() => setOpenId(openId === v.id ? null : v.id)} aria-expanded={openId === v.id} className={secondaryButton}>
                    Details
                  </button>
                  {i === 0 ? (
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Current</span>
                  ) : (
                    <button type="button" disabled={busy} onClick={() => restore(v)} className={secondaryButton}>
                      Restore
                    </button>
                  )}
                </div>
                <p className="mt-2 font-mono text-[11px] text-slate-500">
                  {time(Date.parse(v.savedAt))} • {v.savedBy} • {v.dashboard.panels.length} panels
                </p>
                {openId === v.id && <pre className="mt-2 max-h-64 overflow-auto rounded-xl bg-slate-900 p-3.5 font-mono text-[11px] text-slate-300">{JSON.stringify(v.dashboard, null, 2)}</pre>}
              </li>
            ))}
          </ol>
        )}
        <div className="mt-4 flex justify-end border-t border-slate-200 pt-4">
          <button type="button" onClick={onClose} className={secondaryButton}>
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}
