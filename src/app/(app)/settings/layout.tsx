import { SettingsTabs } from "@/components/settings/settings-tabs";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 md:p-8">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900">Settings</h1>
        <p className="mt-0.5 text-xs text-slate-500">Manage workspace users, access roles, telemetry streams, and API credentials.</p>
      </div>
      <SettingsTabs />
      {children}
    </div>
  );
}
