"use client";

import { useState, type ReactNode } from "react";
import { ToastProvider } from "@/components/ui/toast";
import { Header } from "./header";
import { Sidebar } from "./sidebar";

type Props = { fleetStatus: ReactNode; user: ReactNode; infrastructure: ReactNode; children: ReactNode };

export function AppShell({ fleetStatus, user, infrastructure, children }: Props) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <ToastProvider>
      <Header fleetStatus={fleetStatus} user={user} onMenuClick={() => setMobileNavOpen((v) => !v)} />
      <Sidebar infrastructure={infrastructure} mobileOpen={mobileNavOpen} onNavigate={() => setMobileNavOpen(false)} />
      <main className="min-h-screen bg-surface pt-16 transition-[padding] duration-200 md:pl-60 sidebar-collapsed:pl-16">{children}</main>
    </ToastProvider>
  );
}
