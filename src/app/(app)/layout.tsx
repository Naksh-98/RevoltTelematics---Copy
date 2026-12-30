import { Suspense } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { FleetStatus, FleetStatusFallback, Infrastructure, InfrastructureFallback, UserBadge, UserBadgeFallback } from "@/components/shell/shell-data";

/** Signed-in pages: header, sidebar and content. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      fleetStatus={
        <Suspense fallback={<FleetStatusFallback />}>
          <FleetStatus />
        </Suspense>
      }
      user={
        <Suspense fallback={<UserBadgeFallback />}>
          <UserBadge />
        </Suspense>
      }
      infrastructure={
        <Suspense fallback={<InfrastructureFallback />}>
          <Infrastructure />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}
