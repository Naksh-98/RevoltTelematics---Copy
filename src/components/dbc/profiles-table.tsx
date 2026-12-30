"use client";

import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { useTransientState } from "@/hooks/use-transient-state";
import type { DbcProfile } from "@/types/dbc";

const statusCls: Record<DbcProfile["status"], string> = {
  Active: "bg-secondary-container/60 text-on-secondary-container",
  Testing: "bg-primary-fixed text-primary",
  Draft: "bg-surface-container text-on-surface-variant",
};

export type DbcAction = "view" | "edit" | "update" | "download" | "duplicate" | "delete" | "test";

const menuItems: { action: DbcAction; label: string; icon: string }[] = [
  { action: "view", label: "View Parsed DBC", icon: "visibility" },
  { action: "edit", label: "View / Edit DBC", icon: "edit" },
  { action: "update", label: "Update DBC File", icon: "upload_file" },
  { action: "download", label: "Download DBC File", icon: "download" },
  { action: "duplicate", label: "Duplicate", icon: "content_copy" },
  { action: "delete", label: "Delete DBC", icon: "delete" },
];
const MENU_W = 208;
const MENU_H = 260;

type MenuState = { profile: DbcProfile; button: HTMLElement; top: number; left: number };

/** Below the button, or above it when there is no room; null once the button is scrolled out of view. */
function placeMenu(profile: DbcProfile, button: HTMLElement): MenuState | null {
  const r = button.getBoundingClientRect();
  if (r.bottom < 0 || r.top > window.innerHeight) return null;
  const below = r.bottom + 4 + MENU_H <= window.innerHeight;
  return { profile, button, top: below ? r.bottom + 4 : Math.max(8, r.top - 4 - MENU_H), left: Math.max(8, r.right - MENU_W) };
}

type Props = {
  profiles: DbcProfile[];
  activeFile: string | null;
  onSelect: (p: DbcProfile) => void;
  onAction: (action: DbcAction, p: DbcProfile) => void;
};

export function ProfilesTable({ profiles, activeFile, onSelect, onAction }: Props) {
  const [query, setQuery] = useState("");
  // Fixed position, so the table's horizontal scroll container cannot clip the menu.
  const [menu, setMenu] = useTransientState<MenuState | null>(null);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    const follow = () => setMenu(placeMenu(menu.profile, menu.button));
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("click", close);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", follow, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", follow, true);
      window.removeEventListener("resize", close);
    };
  }, [menu, setMenu]);

  const toggleMenu = (p: DbcProfile, button: HTMLElement) => {
    if (menu?.profile.file === p.file) return setMenu(null);
    setMenu(placeMenu(p, button));
  };

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? profiles.filter((p) => [p.file, p.description, p.platform, p.fleet].some((v) => v.toLowerCase().includes(q))) : profiles;
  }, [profiles, query]);

  return (
    <section className="flex flex-col gap-space-md">
      <div className="flex flex-wrap items-center justify-between gap-space-md">
        <div className="flex items-center gap-2">
          <Icon name="layers" className="text-[22px] text-primary" />
          <h2 className="font-headline-sm text-headline-sm text-on-surface">Uploaded DBC Files</h2>
          <span className="rounded-full bg-surface-container px-2.5 py-0.5 font-metric-mono text-[11px] text-on-surface-variant">{profiles.length} {profiles.length === 1 ? "file" : "files"}</span>
        </div>
        <div className="relative">
          <Icon name="filter_list" className="absolute top-2 left-2.5 text-[17px] text-outline" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search DBC name / OEM..."
            className="h-9 w-64 rounded-lg border border-outline-variant/40 bg-surface-container-lowest pr-3 pl-8 text-body-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-outline-variant/30 bg-surface-container-lowest shadow-sm">
        <table className="w-full min-w-[1040px] border-collapse text-left">
          <thead>
            <tr className="bg-surface-container-low font-label-sm text-label-sm tracking-wider text-on-surface-variant uppercase">
              <th className="px-space-lg py-3">Profile / DBC File</th>
              <th className="px-3 py-3">Status &amp; Checksum</th>
              <th className="px-3 py-3">Messages / Signals</th>
              <th className="px-3 py-3">CAN Architecture</th>
              <th className="px-3 py-3">Assigned Fleet</th>
              <th className="px-3 py-3 text-right">Options</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container-low text-body-md">
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-on-surface-variant">
                  {profiles.length === 0 ? "No DBC files yet. Upload one to get started." : `No DBC files match “${query}”.`}
                </td>
              </tr>
            )}
            {rows.map((p) => {
              const active = p.file === activeFile;
              return (
                <tr key={p.file} onClick={() => onSelect(p)} className={`cursor-pointer transition-colors ${active ? "bg-primary-fixed/20" : "hover:bg-surface-container-low/50"}`}>
                  <td className="px-space-lg py-4">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${active ? "bg-primary text-on-primary" : "bg-surface-container text-primary"}`}>
                        <Icon name={p.status === "Testing" ? "build_circle" : "terminal"} className="text-[19px]" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-title-md text-title-md text-on-surface">{p.file}</span>
                          <span className="rounded bg-surface-container px-1.5 py-0.5 font-metric-mono text-[10px] text-primary">{p.version}</span>
                        </div>
                        <span className="text-body-sm text-on-surface-variant">{p.description}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-4">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-label-sm text-label-sm ${statusCls[p.status]}`}>
                      <span className="h-1.5 w-1.5 rounded-full bg-current" /> {p.status}
                    </span>
                    <div className="mt-1 font-metric-mono text-[11px] text-outline">{p.checksum}</div>
                  </td>
                  <td className="px-3 py-4">
                    <div className="font-metric-mono text-metric-mono text-on-surface">
                      <span className="text-primary">{p.messages} Msgs</span> • {p.signals} Sigs
                    </div>
                    <div className="text-body-sm text-on-surface-variant">{p.parseNote}</div>
                  </td>
                  <td className="px-3 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`rounded px-2 py-0.5 font-metric-mono text-[11px] ${p.bus === "CAN FD" ? "bg-secondary-container/60 text-on-secondary-container" : "bg-surface-container text-on-surface"}`}>
                        {p.bus}
                      </span>
                      <span className="font-metric-mono text-[11px] text-on-surface-variant">{p.baud}</span>
                    </div>
                  </td>
                  <td className="px-3 py-4">
                    <div className="flex items-center gap-1.5 font-metric-mono text-metric-mono text-primary">
                      <Icon name={p.icon} className="text-[17px]" /> {p.units}
                    </div>
                    <div className="text-body-sm text-on-surface-variant">{p.fleet}</div>
                  </td>
                  <td className="px-3 py-4" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        title="Run decoder test"
                        aria-label={`Run decoder test with ${p.file}`}
                        onClick={() => onAction("test", p)}
                        className="rounded p-1.5 text-secondary hover:bg-surface-container"
                      >
                        <Icon name="play_arrow" className="text-[18px]" />
                      </button>
                      <button
                        type="button"
                        aria-haspopup="menu"
                        aria-expanded={menu?.profile.file === p.file}
                        aria-label={`Options for ${p.file}`}
                        onClick={(e) => {
                          e.nativeEvent.stopImmediatePropagation();
                          toggleMenu(p, e.currentTarget);
                        }}
                        className="flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1.5 font-label-md text-label-md text-on-surface hover:bg-surface-container-high"
                      >
                        Options <Icon name="expand_more" className="text-[16px]" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {menu && (
        <div role="menu" style={{ top: menu.top, left: menu.left, width: MENU_W }} className="fixed z-50 rounded-xl bg-surface-container-lowest py-1.5 shadow-xl ring-1 ring-outline-variant/30">
          {menuItems.map((m) => (
            <button
              key={m.action}
              type="button"
              role="menuitem"
              onClick={() => onAction(m.action, menu.profile)}
              className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-body-md hover:bg-surface-container-low ${
                m.action === "delete" ? "mt-1 border-t border-surface-container text-error" : "text-on-surface"
              }`}
            >
              <Icon name={m.icon} className={`text-[17px] ${m.action === "delete" ? "" : "text-outline"}`} /> {m.label}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
