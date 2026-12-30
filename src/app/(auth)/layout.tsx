import Image from "next/image";
import { Suspense } from "react";
import { SystemStatus } from "@/components/auth/system-status";

/** Signed-out pages: brand bar, centred card, footer. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-outline-variant bg-surface-container-lowest">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Image src="/images/revolt-logo.svg" alt="Revolt" width={96} height={48} preload />
            <span className="border-l border-outline-variant pl-3 text-label-md text-on-surface-variant">Telematics OS</span>
          </div>
          <Suspense>
            <SystemStatus />
          </Suspense>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-[420px] rounded-lg border border-outline-variant bg-surface-container-lowest p-6 shadow-sm sm:p-8">{children}</div>
      </main>
      <footer className="border-t border-outline-variant">
        <p className="mx-auto w-full max-w-7xl px-4 py-4 text-body-sm text-on-surface-variant sm:px-6">© Revolt Telematics OS</p>
      </footer>
    </div>
  );
}
