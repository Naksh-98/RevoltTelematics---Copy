"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { useDismiss } from "@/hooks/use-dismiss";
import { logout } from "@/server-actions/auth";
import type { CurrentUser } from "@/types/fleet";

/** Items without `href` have no page yet and are shown as "Soon". */
const items: { icon: string; label: string; href?: string }[] = [
  { icon: "manage_accounts", label: "Profile & Account Settings", href: "/settings/general" },
  { icon: "group", label: "Team & Role Permissions", href: "/settings/roles" },
  { icon: "key", label: "API Keys & Webhooks", href: "/settings/api-keys" },
  { icon: "straighten", label: "Telematics Units" },
  { icon: "notifications", label: "Notification Preferences", href: "/alerts?tab=settings" },
  { icon: "menu_book", label: "Documentation & Support" },
];

const itemClass = "flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium";

export function ProfileMenu({ user }: { user: CurrentUser }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  const dismiss = useCallback((reason: "escape" | "outside") => {
    setOpen(false);
    if (reason === "escape") trigger.current?.focus();
  }, []);
  useDismiss(open, dismiss, root);

  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="profile-menu"
        aria-label={`Account menu for ${user.name}`}
        className="flex items-center gap-3 rounded-xl p-1 transition-colors hover:bg-slate-50"
      >
        <Avatar initials={user.initials} className="h-8 w-8 text-xs" />
        <span className="hidden flex-col text-left lg:flex">
          <span className="text-xs leading-tight font-semibold text-slate-900">{user.name}</span>
          <span className="text-[11px] text-slate-500">{user.title}</span>
        </span>
      </button>

      {open && (
        <div id="profile-menu" className="absolute top-full right-0 z-50 mt-3 w-72 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl shadow-slate-900/10">
          <div className="flex items-start gap-3 border-b border-slate-100 bg-slate-50/50 p-4">
            <Avatar initials={user.initials} className="h-10 w-10 text-sm" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-xs font-bold text-slate-900">{user.name}</p>
                <span className="max-w-24 shrink-0 truncate rounded-full border border-sky-200/80 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700 capitalize">{user.role}</span>
              </div>
              <p className="truncate text-[11px] text-slate-500">{user.title}</p>
              <p className="mt-0.5 truncate font-mono text-[11px] text-slate-500" title={user.email}>
                {user.email}
              </p>
            </div>
          </div>

          <nav aria-label="Account" className="space-y-0.5 p-1.5">
            {items.map((item) =>
              item.href ? (
                <Link key={item.label} href={item.href} onClick={() => setOpen(false)} className={`${itemClass} text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900`}>
                  <Icon name={item.icon} className="text-[17px] text-slate-400" />
                  {item.label}
                </Link>
              ) : (
                <span key={item.label} className={`${itemClass} text-slate-400`}>
                  <Icon name={item.icon} className="text-[17px] text-slate-300" />
                  {item.label}
                  <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">Soon</span>
                </span>
              ),
            )}
          </nav>

          <form action={logout} className="border-t border-slate-100 p-1.5">
            <button type="submit" className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50">
              <Icon name="logout" className="text-[17px]" />
              Sign Out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function Avatar({ initials, className }: { initials: string; className: string }) {
  return <span className={`flex shrink-0 items-center justify-center rounded-full bg-sky-100 font-semibold text-sky-700 ring-2 ring-slate-100 ${className}`}>{initials}</span>;
}
