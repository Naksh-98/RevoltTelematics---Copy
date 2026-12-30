"use client";

import { useEffect, useRef } from "react";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import { useTransientState } from "@/hooks/use-transient-state";
import { bulkMenu } from "@/lib/constants/devices";
import { pillButton } from "./styles";

/** `deviceCount` is how many devices an export covers. */
export function BulkMenu({ deviceCount }: { deviceCount: number }) {
  const toast = useToast();
  const [open, setOpen] = useTransientState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open, setOpen]);

  return (
    <div className="relative" ref={root}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className={pillButton}>
        <Icon name="tune" className="text-[18px] text-outline" />
        <span>Bulk Operations</span>
        <Icon name="expand_more" className="text-[16px] text-outline" />
      </button>
      {open && (
        <div className="absolute left-0 z-30 mt-2 w-72 rounded-xl bg-surface-container-lowest py-1.5 shadow-xl ring-1 ring-outline-variant/30">
          <div className="px-3 py-1 font-label-sm text-label-sm tracking-wider text-outline uppercase">Telemetry &amp; Shadow Dumps</div>
          {bulkMenu.exports.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setOpen(false);
                toast(`${item.label}: ${deviceCount} devices`, item.icon);
              }}
              className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-body-md text-on-surface transition-colors hover:bg-surface-container-low"
            >
              <Icon name={item.icon} className="text-[16px] text-primary" />
              <span>{item.label}</span>
            </button>
          ))}
          <div className="my-1.5 h-px bg-surface-container-high" />
          <div className="px-3 py-1 font-label-sm text-label-sm tracking-wider text-outline uppercase">Ingestion Actions</div>
          <label className="flex cursor-pointer items-center gap-2 px-3 py-1.5 text-body-md text-on-surface transition-colors hover:bg-surface-container-low">
            <Icon name="upload_file" className="text-[16px] text-tertiary" />
            <span>Bulk Metadata Import (.csv, .xlsx)</span>
            <input
              type="file"
              accept=".csv,.xlsx"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                setOpen(false);
                if (file) toast(`Staged ${file.name} for metadata import`, "upload_file");
              }}
            />
          </label>
        </div>
      )}
    </div>
  );
}
