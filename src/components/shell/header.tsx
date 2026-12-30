import Image from "next/image";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";

export function Header({ onMenuClick, fleetStatus, user }: { onMenuClick: () => void; fleetStatus: ReactNode; user: ReactNode }) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md md:px-6">
      <div className="flex items-center gap-4 md:gap-8">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 md:hidden"
          aria-label="Toggle navigation"
        >
          <Icon name="menu" className="text-[22px]" />
        </button>

        <div className="flex items-center gap-3">
          <Image src="/images/revolt-logo.svg" alt="Revolt" width={96} height={48} preload />
          <span className="hidden border-l border-slate-200 pl-3 text-[11px] font-medium tracking-wide text-slate-500 uppercase sm:inline">Telematics OS</span>
        </div>

        <div className="hidden items-center gap-2 rounded-full border border-slate-200/60 bg-slate-100/80 px-3 py-1.5 sm:flex">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          {fleetStatus}
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        <div className="relative hidden items-center md:flex">
          <Icon name="search" className="absolute left-3 text-[18px] text-slate-400" />
          <input
            type="text"
            placeholder="Search by VIN, node, or CAN ID..."
            className="h-9 w-72 rounded-xl border border-slate-200 bg-slate-50 pr-10 pl-9 text-xs text-slate-800 transition-all placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none"
          />
          <kbd className="absolute right-2.5 rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-400 shadow-2xs">
            ⌘K
          </kbd>
        </div>

        <div className="hidden items-center gap-1.5 rounded-full border border-emerald-200/60 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 sm:flex">
          <Icon name="sync" className="animate-spin text-[15px] [animation-duration:3s]" />
          <span>CAN Live</span>
        </div>

        <button
          type="button"
          className="relative rounded-xl p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
          aria-label="Notifications"
        >
          <Icon name="notifications" className="text-[20px]" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500" />
        </button>

        <div className="hidden h-6 w-px bg-slate-200 sm:block" />

        {user}
      </div>
    </header>
  );
}
