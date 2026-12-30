import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser, getFleetSummary } from "@/lib/api/services/fleet";
import { ProfileMenu } from "./profile-menu";

// Server-rendered parts of the header and sidebar. If the backend is down these
// fall back to a dash, so the rest of the page still works.

async function optional<T>(load: () => Promise<T>): Promise<T | null> {
  await connection();
  try {
    return await load();
  } catch (e) {
    unstable_rethrow(e); // e.g. the redirect to sign-in
    // Already logged by the API client.
    return null;
  }
}

export async function FleetStatus() {
  const fleet = await optional(getFleetSummary);
  if (!fleet) return <FleetStatusFallback />;
  return (
    <>
      <span className="font-mono text-xs font-semibold text-slate-700">
        {fleet.online.toLocaleString("en-US")} / {fleet.total.toLocaleString("en-US")} Online
      </span>
      <span className="text-xs font-semibold text-emerald-600">({fleet.onlinePct}%)</span>
    </>
  );
}

export function FleetStatusFallback() {
  return <span className="font-mono text-xs font-semibold text-slate-400">— / — Online</span>;
}

export async function UserBadge() {
  const user = await optional(getCurrentUser);
  if (!user) return <UserBadgeFallback />;
  return <ProfileMenu user={user} />;
}

export function UserBadgeFallback() {
  return <div className="ml-1 h-8 w-8 rounded-full bg-slate-100 ring-2 ring-slate-100" />;
}

export async function Infrastructure() {
  const fleet = await optional(getFleetSummary);
  if (!fleet) return <InfrastructureFallback />;
  return (
    <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50 p-3">
      {fleet.infrastructure.map((row) => (
        <div key={row.label} className="flex items-center justify-between text-xs">
          <span className="text-slate-500">{row.label}</span>
          {row.tone === "ok" ? (
            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-emerald-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> {row.value}
            </span>
          ) : (
            <span className="font-mono text-[11px] font-medium text-slate-700">{row.value}</span>
          )}
        </div>
      ))}
    </div>
  );
}

export function InfrastructureFallback() {
  return <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs text-slate-400">Status unavailable</div>;
}
