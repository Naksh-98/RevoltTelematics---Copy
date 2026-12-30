"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { settingsTabs } from "@/lib/constants/settings";

export function SettingsTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Settings sections" className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-200">
      {settingsTabs.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs whitespace-nowrap transition-colors ${
              active ? "rounded-t-lg border-sky-600 bg-sky-50/60 font-semibold text-sky-700" : "border-transparent font-medium text-slate-500 hover:border-slate-300 hover:text-slate-800"
            }`}
          >
            <Icon name={tab.icon} className="text-[17px]" />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
