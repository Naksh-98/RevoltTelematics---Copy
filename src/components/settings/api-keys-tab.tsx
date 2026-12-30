"use client";

import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { useApiAction } from "@/hooks/use-api-action";
import { useTransientState } from "@/hooks/use-transient-state";
import { apiKeyScopes } from "@/lib/constants/settings";
import { createApiKey, revokeApiKey } from "@/server-actions/settings";
import type { ApiKey } from "@/types/settings";
import { Chip, type Tone } from "./chip";
import { ConfirmDelete } from "@/components/ui/confirm-delete";
import { ItemForm, toOptions, type Values } from "@/components/ui/item-form";
import { RowButton, SettingsTable } from "./settings-table";
import { primaryButton, secondaryButton } from "@/components/ui/form-styles";

const scopeTones: Record<string, Tone> = { "Read/Write Telemetry": "sky", "Firmware & OTA": "indigo", "Alerts Webhook": "emerald" };

type Row = ApiKey & { lastUsed: string };
type Dialog = { type: "create" } | { type: "secret"; name: string; secret: string } | { type: "revoke"; key: Row } | null;

export function ApiKeysTab({ keys }: { keys: Row[] }) {
  const [dialog, setDialog] = useTransientState<Dialog>(null);
  const run = useApiAction();
  const toast = useToast();
  const close = () => setDialog(null);

  const copy = async (text: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast(message);
    } catch {
      toast("Could not copy. Select the text and copy it yourself.", "error");
    }
  };

  const create = async (values: Values) => {
    const result = await run("create-key", () => createApiKey({ name: values.name, scope: values.scope }));
    if (result.ok) setDialog({ type: "secret", name: result.data.key.name, secret: result.data.secret });
  };

  const revoke = async (key: Row) => {
    const result = await run(`revoke-${key.id}`, () => revokeApiKey(key.id));
    close();
    if (result.ok) toast(`Revoked "${key.name}"`);
  };

  return (
    <>
      <SettingsTable
        items={keys}
        noun={["active API key", "active API keys"]}
        searchText={(k) => `${k.name} ${k.prefix} ${k.scope}`}
        columns={[
          { header: "Key Name", cell: (k) => <span className="font-semibold whitespace-nowrap text-slate-900">{k.name}</span> },
          { header: "Token Prefix", cell: (k) => <code className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono whitespace-nowrap text-slate-800">{k.prefix}</code> },
          { header: "Scopes", cell: (k) => <Chip tone={scopeTones[k.scope] ?? "slate"}>{k.scope}</Chip> },
          { header: "Created", cell: (k) => <span className="whitespace-nowrap">{k.createdAt}</span> },
          { header: "Last Used", cell: (k) => <span className="whitespace-nowrap">{k.lastUsed}</span> },
        ]}
        createLabel="Generate API Key"
        onCreate={() => setDialog({ type: "create" })}
        options={(k) => (
          <>
            <RowButton icon="content_copy" label={`Copy token prefix of ${k.name}`} onClick={() => copy(k.prefix, "Token prefix copied")} />
            <RowButton icon="delete" label={`Revoke ${k.name}`} danger onClick={() => setDialog({ type: "revoke", key: k })} />
          </>
        )}
      />

      {dialog?.type === "create" && (
        <ItemForm
          title="Generate API Key"
          subtitle="Lets another system call the telematics API."
          submitLabel="Create Key"
          fields={[
            { name: "name", label: "Key Name", placeholder: "e.g. Fleet Telemetry Staging" },
            { name: "scope", label: "Scope", type: "select", options: toOptions(apiKeyScopes) },
          ]}
          onClose={close}
          onSubmit={create}
        />
      )}

      {dialog?.type === "secret" && (
        // Only the buttons close this dialog: the key cannot be shown again.
        <Modal open onClose={() => {}} size="max-w-lg" labelledBy="secret-title">
          <div className="space-y-4 p-6">
            <h2 id="secret-title" className="text-sm font-bold text-slate-900">
              Copy your key now
            </h2>
            <p className="text-xs text-slate-600">This is the only time the full key for {dialog.name} is shown. Store it somewhere safe.</p>
            <code className="block rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs break-all text-slate-900 select-all">{dialog.secret}</code>
            <div className="flex justify-end gap-2.5">
              <button type="button" onClick={close} className={secondaryButton}>
                Done
              </button>
              <button type="button" autoFocus onClick={() => copy(dialog.secret, "API key copied")} className={primaryButton}>
                Copy Key
              </button>
            </div>
          </div>
        </Modal>
      )}

      {dialog?.type === "revoke" && (
        <ConfirmDelete
          title={`Revoke ${dialog.key.name}?`}
          text="Systems using this key will be refused immediately. This cannot be undone."
          confirmLabel="Revoke Key"
          onClose={close}
          onConfirm={() => revoke(dialog.key)}
        />
      )}
    </>
  );
}
