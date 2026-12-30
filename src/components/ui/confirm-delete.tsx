"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { field, secondaryButton } from "./form-styles";

type Props = {
  title: string;
  text: string;
  confirmLabel: string;
  /** Text the user must type first. */
  typeToConfirm?: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
};

export function ConfirmDelete({ title, text, confirmLabel, typeToConfirm, onClose, onConfirm }: Props) {
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const confirm = async () => {
    setBusy(true);
    await onConfirm();
    setBusy(false);
  };
  return (
    <Modal open onClose={onClose} size="max-w-md" labelledBy="confirm-delete-title">
      <div className="space-y-4 p-6">
        <h2 id="confirm-delete-title" className="text-sm font-bold text-slate-900">
          {title}
        </h2>
        <p className="text-xs break-words text-slate-600">{text}</p>
        {typeToConfirm !== undefined && (
          <label className="block text-xs text-slate-600">
            Type <strong className="break-words text-slate-900">{typeToConfirm}</strong> to confirm
            <input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" className={`mt-1.5 ${field}`} />
          </label>
        )}
        <div className="flex justify-end gap-2.5">
          <button type="button" autoFocus onClick={onClose} className={secondaryButton}>
            Cancel
          </button>
          <button type="button" disabled={busy || (typeToConfirm !== undefined && typed.trim() !== typeToConfirm.trim())} onClick={confirm} className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60">
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
