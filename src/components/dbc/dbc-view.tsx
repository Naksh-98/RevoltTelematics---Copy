"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import { useApiAction } from "@/hooks/use-api-action";
import { useServerState } from "@/hooks/use-server-state";
import { useTransientState } from "@/hooks/use-transient-state";
import { createDbcFile, deleteDbcFile, updateDbcFile } from "@/server-actions/dbc";
import { crc8J1850, formatPayload, parsePayload, withCrc } from "@/lib/can";
import { parseDbc, summarizeDbc } from "@/lib/dbc";
import type { CanMessage, CanMessageList, DbcProfile, DbcStat } from "@/types/dbc";
import { DbcEditModal, type DbcEdit } from "./dbc-edit-modal";
import { DbcParsedModal } from "./dbc-parsed-modal";
import { DbcStats } from "./dbc-stats";
import { DeleteDbcDialog } from "./delete-dbc-dialog";
import { LiveDecoder, type DecodeResult } from "./live-decoder";
import { ProfilesTable, type DbcAction } from "./profiles-table";
import { SignalInspector } from "./signal-inspector";
import { UploadDbcModal, type UploadDbcInput } from "./upload-dbc-modal";

const normalizeId = (id: string) => id.trim().toUpperCase().replace(/^0X/, "");
const findMessage = (messages: CanMessage[], id: string) => messages.find((m) => normalizeId(m.id) === normalizeId(id));

/** BMS frame at peak load: 300.0 V, +80.0 A, 100 % SoC, 52 °C. */
const PEAK_BMS = withCrc([0x0b, 0xb8, 0x03, 0x20, 0xc8, 0x5c, 0x00]);

function decode(messages: CanMessage[], canId: string, payload: string, dlc: number): DecodeResult {
  const t0 = performance.now();
  const message = findMessage(messages, canId);
  if (!message) return { ok: false, error: `CAN ID ${canId || "(empty)"} is not defined in the active DBC profile.` };
  const bytes = parsePayload(payload);
  if (!bytes) return { ok: false, error: "Payload must be space-separated hex bytes, e.g. 0x0A 0x28 …" };
  if (bytes.length !== dlc) return { ok: false, error: `Expected ${dlc} bytes for the selected DLC, got ${bytes.length}.` };
  const crcOk = dlc === 8 ? crc8J1850(bytes.slice(0, 7)) === bytes[7] : true;
  return { ok: true, message, bytes, crcOk, elapsedMs: Math.max(0.001, performance.now() - t0) };
}

function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  Object.assign(document.createElement("a"), { href: url, download: filename }).click();
  URL.revokeObjectURL(url);
}

/** `messages.items` must not be empty; the page shows a notice instead when it is. */
type Props = { files: DbcProfile[]; stats: DbcStat[]; messages: CanMessageList };

export function DbcView({ files, stats, messages: { items: canMessages, hiddenCount } }: Props) {
  const toast = useToast();
  const run = useApiAction();
  const [profiles, setProfiles] = useServerState(files);
  const [activeFile, setActiveFile] = useState(files[0]?.file ?? null);
  const activeProfile = profiles.find((p) => p.file === activeFile) ?? profiles[0] ?? null;
  const [message, setMessage] = useState<CanMessage>(canMessages[0]);
  const [canId, setCanId] = useState(canMessages[0].id);
  const [payload, setPayload] = useState(formatPayload(canMessages[0].sample));
  const [dlc, setDlc] = useState(8);
  const [result, setResult] = useState<DecodeResult>(() => ({ ok: true, message: canMessages[0], bytes: canMessages[0].sample, crcOk: true, elapsedMs: 0.012 }));
  const [flashing, setFlashing] = useState(false);
  const [upload, setUpload] = useTransientState({ open: false, key: 0 });
  const [dialog, setDialog] = useTransientState<{ kind: "view" | "edit" | "delete"; profile: DbcProfile } | null>(null);
  const updateInput = useRef<HTMLInputElement>(null);
  const updateTarget = useRef<string | null>(null);
  const decoderRef = useRef<HTMLElement>(null);

  const runDecoder = (id = canId, data = payload, len = dlc) => {
    setResult(decode(canMessages, id, data, len));
    setFlashing(true);
    setTimeout(() => setFlashing(false), 150);
  };

  const scrollToDecoder = () => decoderRef.current?.scrollIntoView({ behavior: "smooth" });

  const inject = (id: string, bytes: number[]) => {
    const text = formatPayload(bytes);
    setCanId(id);
    setPayload(text);
    setDlc(8);
    runDecoder(id, text, 8);
    scrollToDecoder();
    toast("Injected payload into Live Decoder", "sensors");
  };

  const selectProfile = (p: DbcProfile) => {
    setActiveFile(p.file);
    toast(`Loaded DBC Profile: ${p.file}`, "layers");
  };

  const selectMessage = (m: CanMessage) => {
    setMessage(m);
    setCanId(m.id);
    toast(`Loaded signals for CAN message ${m.id}`, "troubleshoot");
  };

  const testProfile = (p: DbcProfile) => {
    const m = findMessage(canMessages, p.testMessageId) ?? canMessages[0];
    setMessage(m);
    inject(m.id, m.sample);
  };

  const randomize = () => {
    const bytes = withCrc(Array.from({ length: 7 }, () => Math.floor(Math.random() * 256)));
    const text = formatPayload(bytes);
    setPayload(text);
    runDecoder(canId, text, 8);
  };

  const injectPeak = () => {
    const id = canMessages[0].id;
    const text = formatPayload(PEAK_BMS);
    setCanId(id);
    setPayload(text);
    setDlc(8);
    runDecoder(id, text, 8);
    toast("Peak performance telemetry injected", "bolt");
  };

  const duplicate = async (p: DbcProfile) => {
    const copy: DbcProfile = { ...p, file: p.file.replace(/\.dbc$/i, "_draft.dbc"), status: "Draft", units: "Unassigned", fleet: "—" };
    const result = await run(`dbc:${copy.file}`, () => createDbcFile(copy));
    if (!result.ok) return;
    setProfiles((prev) => [...prev, result.data]);
    toast(`Duplicated ${p.file} as draft`, "content_copy");
  };

  /** Save a changed profile and swap it into the list. Returns whether it was saved. */
  const saveProfile = async (file: string, next: DbcProfile) => {
    const result = await run(`dbc:${file}`, () => updateDbcFile(file, next));
    if (!result.ok) return false;
    setProfiles((prev) => prev.map((x) => (x.file === file ? result.data : x)));
    setActiveFile((a) => (a === file ? result.data.file : a));
    return true;
  };

  const saveEdit = async (p: DbcProfile, edit: DbcEdit) => {
    const changed = edit.source !== p.source;
    const next = { ...p, ...edit, ...(changed ? { isSample: false, ...summarizeDbc(parseDbc(edit.source)) } : {}) };
    if (!(await saveProfile(p.file, next))) return;
    setDialog(null);
    toast(`Saved ${edit.file}`, "check_circle");
  };

  const updateFromFile = async (file: File | undefined) => {
    const target = profiles.find((p) => p.file === updateTarget.current);
    if (!file || !target) return;
    const source = await file.text();
    const parsed = parseDbc(source);
    if (parsed.messages.length === 0) return toast(`${file.name} has no CAN messages (BO_). ${target.file} not changed.`, "error");
    const next = { ...target, source, isSample: false, version: parsed.version || target.version, ...summarizeDbc(parsed) };
    if (await saveProfile(target.file, next)) toast(`${target.file} updated from ${file.name}`, "upload_file");
  };

  const remove = async (p: DbcProfile) => {
    const result = await run(`dbc:${p.file}`, () => deleteDbcFile(p.file));
    if (!result.ok) return;
    setProfiles((prev) => prev.filter((x) => x.file !== p.file));
    setDialog(null);
    toast(`Deleted ${p.file}`, "delete");
  };

  const onProfileAction = (action: DbcAction, p: DbcProfile) => {
    switch (action) {
      case "view":
      case "edit":
      case "delete":
        return setDialog({ kind: action, profile: p });
      case "update":
        updateTarget.current = p.file;
        return updateInput.current?.click();
      case "download":
        download(p.file, p.source, "text/plain");
        return toast(`Downloading ${p.file}`, "download");
      case "test":
        return testProfile(p);
      case "duplicate":
        return duplicate(p);
    }
  };

  const submitUpload = async (v: UploadDbcInput) => {
    const parsed = parseDbc(v.source);
    const created: DbcProfile = {
      file: v.name.trim(),
      version: parsed.version || "v1.0",
      description: v.platform,
      platform: v.platform,
      status: "Active",
      checksum: "CRC8 J1850 Valid",
      ...summarizeDbc(parsed),
      bus: v.protocol === "CAN FD" ? "CAN FD" : "CAN 2.0B",
      baud: v.baud,
      icon: "two_wheeler",
      units: "0 Units",
      fleet: "Unassigned",
      testMessageId: canMessages[0].id,
      source: v.source,
    };
    const result = await run(`dbc:${created.file}`, () => createDbcFile(created));
    if (!result.ok) return;
    setProfiles((prev) => [result.data, ...prev]);
    setActiveFile(result.data.file);
    setUpload((u) => ({ ...u, open: false }));
    toast(`${created.file} uploaded: ${created.messages} messages, ${created.signals} signals`, "rocket_launch");
  };

  return (
    <div className="flex w-full flex-col gap-space-xl px-4 py-space-lg md:px-space-xl">
      <div className="flex flex-wrap items-end justify-between gap-space-md">
        <div>
          <div className="mb-1 flex items-center gap-2 font-metric-mono text-[11px] tracking-wider text-primary uppercase">
            Diagnostic &amp; Telemetry Bus <span className="h-1 w-1 rounded-full bg-outline" />
            <span className="font-body-sm tracking-normal text-on-surface-variant normal-case">CAN Matrix Parser v3.8</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg tracking-tight text-on-surface">CAN DBC Database &amp; Signal Parser</h1>
          <p className="max-w-2xl text-body-md text-on-surface-variant">Upload, inspect, decode, and manage CAN bus DBC definitions and telemetry mapping matrices.</p>
        </div>
        <div className="flex flex-wrap items-center gap-space-sm">
          <button
            type="button"
            onClick={() => setUpload((u) => ({ open: true, key: u.key + 1 }))}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 font-label-md text-label-md text-on-primary shadow-sm hover:bg-primary-container"
          >
            <Icon name="add_circle" className="text-[18px]" /> Create / Upload New DBC
          </button>
          <button
            type="button"
            onClick={() => {
              download("can-signal-matrix.json", JSON.stringify(canMessages, null, 2), "application/json");
              toast("Signal matrix export generated (JSON)", "file_download");
            }}
            className="flex items-center gap-1.5 rounded-lg bg-surface-container-lowest px-4 py-2 font-label-md text-label-md text-on-surface shadow-sm hover:bg-surface-container"
          >
            <Icon name="file_download" className="text-[18px]" /> Export Matrix
          </button>
          <button
            type="button"
            onClick={scrollToDecoder}
            className="flex items-center gap-1.5 rounded-lg bg-primary-fixed/50 px-4 py-2 font-label-md text-label-md text-primary hover:bg-primary-fixed"
          >
            <Icon name="stream" className="text-[18px]" /> Live Test Stream Decoder
          </button>
        </div>
      </div>

      <DbcStats stats={stats} />

      <ProfilesTable profiles={profiles} activeFile={activeProfile?.file ?? null} onSelect={selectProfile} onAction={onProfileAction} />
      <input
        ref={updateInput}
        type="file"
        accept=".dbc,.txt"
        className="hidden"
        aria-label="Replacement DBC file"
        onChange={(e) => {
          void updateFromFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      <SignalInspector
        messages={canMessages}
        hiddenCount={hiddenCount}
        activeDbcLabel={activeProfile ? `${activeProfile.file} (${activeProfile.platform})` : "No DBC selected"}
        message={message}
        onSelectMessage={selectMessage}
        onInject={(m) => inject(m.id, m.sample)}
        onBookmark={(m) => toast(`Signal definitions for ${m.name} saved`, "bookmark")}
        onAddSignal={() => toast("Adding custom signal mapping definition", "add")}
        onMoreMessages={() => toast("Loading more CAN messages from the active DBC…", "unfold_more")}
      />

      <LiveDecoder
        ref={decoderRef}
        canId={canId}
        payload={payload}
        dlc={dlc}
        result={result}
        flashing={flashing}
        onCanId={setCanId}
        onPayload={setPayload}
        onDlc={setDlc}
        onRandomize={randomize}
        onInjectPeak={injectPeak}
        onDecode={() => runDecoder()}
      />

      <UploadDbcModal
        key={upload.key}
        open={upload.open}
        onClose={() => setUpload((u) => ({ ...u, open: false }))}
        onSubmit={submitUpload}
        existing={profiles.map((p) => p.file)}
      />

      {dialog?.kind === "view" && <DbcParsedModal profile={dialog.profile} onClose={() => setDialog(null)} />}
      {dialog?.kind === "edit" && (
        <DbcEditModal
          profile={dialog.profile}
          takenNames={profiles.filter((p) => p.file !== dialog.profile.file).map((p) => p.file)}
          onClose={() => setDialog(null)}
          onSave={(edit) => saveEdit(dialog.profile, edit)}
        />
      )}
      {dialog?.kind === "delete" && <DeleteDbcDialog profile={dialog.profile} onClose={() => setDialog(null)} onConfirm={() => remove(dialog.profile)} />}
    </div>
  );
}
