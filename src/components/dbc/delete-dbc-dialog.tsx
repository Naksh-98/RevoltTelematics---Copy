"use client";

import { Modal } from "@/components/ui/modal";
import type { DbcProfile } from "@/types/dbc";

export function DeleteDbcDialog({ profile: p, onClose, onConfirm }: { profile: DbcProfile; onClose: () => void; onConfirm: () => void }) {
  return (
    <Modal open onClose={onClose} size="max-w-md" labelledBy="delete-dbc-title">
      <div className="space-y-4 p-6">
        <h3 id="delete-dbc-title" className="font-headline-sm text-headline-sm text-on-surface">
          Delete this DBC file?
        </h3>
        <p className="text-body-md break-words text-on-surface-variant">
          <strong className="font-metric-mono text-on-surface">{p.file}</strong> will be removed from the list.
          {p.status === "Active" && ` It is active and assigned to ${p.units}.`} Download it first if you need a copy.
        </p>
        <div className="flex justify-end gap-3">
          <button type="button" autoFocus onClick={onClose} className="rounded-lg bg-surface-container px-4 py-2 font-label-md text-label-md hover:bg-surface-container-high">
            Cancel
          </button>
          <button type="button" onClick={onConfirm} className="rounded-lg bg-error px-4 py-2 font-label-md text-label-md text-white hover:opacity-90">
            Delete DBC
          </button>
        </div>
      </div>
    </Modal>
  );
}
