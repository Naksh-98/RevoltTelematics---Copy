"use client";

import type { ComponentProps } from "react";
import { useToast } from "@/components/ui/toast";
import { useApiAction } from "@/hooks/use-api-action";
import { useTransientState } from "@/hooks/use-transient-state";
import { deleteItem, saveItem } from "@/server-actions/settings";
import type { SettingsInputs, SettingsKind } from "@/types/settings";
import { ConfirmDelete } from "@/components/ui/confirm-delete";
import { ItemForm, type Field, type Values } from "@/components/ui/item-form";
import { RowButton, SettingsTable } from "./settings-table";

type Props<T, K extends SettingsKind> = Omit<ComponentProps<typeof SettingsTable<T & { id: string }>>, "createLabel" | "onCreate" | "options"> & {
  kind: K;
  /** Name used in buttons and messages, e.g. "Stream". */
  label: string;
  subtitle: string;
  nameOf: (item: T) => string;
  fields: Field[];
  toValues: (item: T) => Values;
  toInput: (values: Values) => SettingsInputs[K];
  deleteText: (item: T) => string;
};

type Dialog<T> = { type: "create" } | { type: "edit" | "delete"; item: T } | null;

/** A settings list with create, edit and delete. The page reloads its data after each change. */
export function EditableList<T extends { id: string }, K extends SettingsKind>({ kind, label, subtitle, nameOf, fields, toValues, toInput, deleteText, ...table }: Props<T, K>) {
  const [dialog, setDialog] = useTransientState<Dialog<T>>(null);
  const run = useApiAction();
  const toast = useToast();
  const close = () => setDialog(null);

  const save = async (values: Values) => {
    const id = dialog?.type === "edit" ? dialog.item.id : null;
    const result = await run(`save-${kind}`, () => saveItem(kind, id, toInput(values)));
    if (!result.ok) return;
    close();
    toast(id === null ? `${label} created` : `${label} updated`);
  };

  const remove = async (item: T) => {
    const result = await run(`delete-${item.id}`, () => deleteItem(kind, item.id));
    close();
    if (result.ok) toast(`${label} deleted`);
  };

  return (
    <>
      <SettingsTable
        {...table}
        createLabel={`Create ${label}`}
        onCreate={() => setDialog({ type: "create" })}
        options={(item) => (
          <>
            <RowButton icon="edit" label={`Edit ${nameOf(item)}`} onClick={() => setDialog({ type: "edit", item })} />
            <RowButton icon="delete" label={`Delete ${nameOf(item)}`} danger onClick={() => setDialog({ type: "delete", item })} />
          </>
        )}
      />
      {(dialog?.type === "create" || dialog?.type === "edit") && (
        <ItemForm
          title={dialog.type === "create" ? `Create ${label}` : `Edit ${label}`}
          subtitle={subtitle}
          submitLabel={dialog.type === "create" ? `Create ${label}` : "Save Changes"}
          fields={fields}
          initial={dialog.type === "edit" ? toValues(dialog.item) : undefined}
          onClose={close}
          onSubmit={save}
        />
      )}
      {dialog?.type === "delete" && (
        <ConfirmDelete title={`Delete ${nameOf(dialog.item)}?`} text={deleteText(dialog.item)} confirmLabel={`Delete ${label}`} onClose={close} onConfirm={() => remove(dialog.item)} />
      )}
    </>
  );
}
