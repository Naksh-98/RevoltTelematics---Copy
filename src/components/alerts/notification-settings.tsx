"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import type { Integration, NotificationSettingsData } from "@/types/alerts";

const statusCls: Record<Integration["status"], string> = {
  Active: "bg-secondary-fixed text-on-secondary-fixed",
  Ready: "bg-secondary-fixed text-on-secondary-fixed",
  Idle: "bg-surface-container text-on-surface-variant",
};

export function NotificationSettings({ settings, onTest }: { settings: NotificationSettingsData; onTest: (name: string) => void }) {
  return (
    <section className="flex flex-col gap-space-lg">
      <div className="flex flex-col rounded-xl bg-surface-container-lowest p-space-md shadow-sm">
        <span className="font-title-md text-title-md text-on-surface">Dispatch Integration Channels</span>
        <span className="text-body-sm text-on-surface-variant">Configure enterprise routing endpoints for multi-channel vehicle alerts and failover relays</span>
      </div>

      <div className="grid grid-cols-1 gap-space-md md:grid-cols-2">
        {settings.integrations.map((i) => (
          <IntegrationCard key={i.name} integration={i} onTest={() => onTest(i.name)} />
        ))}
      </div>

      <div className="flex flex-col gap-space-md rounded-xl bg-surface-container-lowest p-space-lg shadow-sm">
        <span className="font-title-md text-title-md text-on-surface">Notification Throttling &amp; Digest Rates</span>
        <div className="grid grid-cols-1 gap-space-md md:grid-cols-3">
          {settings.throttlePolicies.map((p) => (
            <div key={p.label} className="flex flex-col gap-2 rounded-lg bg-surface-container-low p-space-md">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">{p.label}</span>
              <span className={`font-metric-mono text-metric-lg ${p.tone}`}>{p.value}</span>
              <span className="text-body-sm text-on-surface-variant">{p.note}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function IntegrationCard({ integration: i, onTest }: { integration: Integration; onTest: () => void }) {
  const [reveal, setReveal] = useState(false);
  return (
    <div className="flex flex-col gap-space-md rounded-xl bg-surface-container-lowest p-space-lg shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-space-sm">
          <div className={`flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container text-lg font-bold ${i.iconTone}`}>
            {i.icon ? <Icon name={i.icon} className="text-[20px]" /> : "#"}
          </div>
          <div className="flex flex-col">
            <span className="font-headline-sm text-headline-sm text-on-surface">{i.name}</span>
            <span className="text-body-sm text-on-surface-variant">{i.description}</span>
          </div>
        </div>
        <span className={`rounded-full px-2 py-0.5 font-metric-mono text-label-sm ${statusCls[i.status]}`}>{i.status}</span>
      </div>
      <label className="flex flex-col gap-2">
        <span className="font-label-sm text-label-sm text-on-surface-variant">{i.field.label}</span>
        <div className="flex items-center gap-2">
          <input
            readOnly
            type={i.field.secret && !reveal ? "password" : "text"}
            value={i.field.value}
            className="h-9 w-full rounded-lg bg-surface-container-low px-3 font-metric-mono text-body-sm text-on-surface focus:outline-none"
          />
          {i.field.secret && (
            <button type="button" onClick={() => setReveal((v) => !v)} aria-label={reveal ? "Hide key" : "Show key"} className="rounded-lg p-2 text-outline hover:bg-surface-container">
              <Icon name={reveal ? "visibility_off" : "visibility"} className="text-[18px]" />
            </button>
          )}
        </div>
      </label>
      <div className="flex items-center justify-between text-body-sm">
        {i.extra ? (
          <span className="text-on-surface-variant">
            {i.extra.label} <span className={`ml-1 font-metric-mono font-semibold ${i.extra.tone}`}>{i.extra.value}</span>
          </span>
        ) : (
          <span />
        )}
        <button type="button" onClick={onTest} className="flex items-center gap-1 font-label-md text-label-md text-primary hover:underline">
          <Icon name="send" className="text-[15px]" /> Send Test
        </button>
      </div>
    </div>
  );
}
