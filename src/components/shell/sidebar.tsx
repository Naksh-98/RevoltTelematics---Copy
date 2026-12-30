"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useSyncExternalStore, type ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { navItems } from "@/lib/constants/fleet";
import { isSidebarCollapsed, setSidebarCollapsed, subscribeSidebar } from "@/lib/sidebar-state";

type SidebarProps = {
  infrastructure: ReactNode;
  mobileOpen: boolean;
  onNavigate: () => void;
};

export function Sidebar({ infrastructure, mobileOpen, onNavigate }: SidebarProps) {
  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 top-16 z-30 bg-slate-900/30 md:hidden" onClick={onNavigate} aria-hidden="true" />
      )}
      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 flex w-60 flex-col justify-between border-r border-slate-200/80 bg-white p-4 transition-[transform,width,padding] duration-200 md:translate-x-0 sidebar-collapsed:w-16 sidebar-collapsed:px-3 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <CollapseButton />
        <div className="space-y-6">
          <div>
            <p className="mb-2 px-3 sidebar-collapsed:hidden text-[10px] font-bold tracking-widest text-slate-400 uppercase">Overview</p>
            <nav className="space-y-1">
              {navItems.map((item) => (
                <NavLink key={item.href} {...item} section={item.href} onNavigate={onNavigate} />
              ))}
            </nav>
          </div>

          <div className="sidebar-collapsed:hidden">
            <p className="mb-2 px-3 text-[10px] font-bold tracking-widest text-slate-400 uppercase">Infrastructure</p>
            {infrastructure}
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4">
          <NavLink href="/settings/general" section="/settings" label="Settings" icon="settings" onNavigate={onNavigate} />
        </div>
      </aside>
    </>
  );
}

function CollapseButton() {
  const collapsed = useSyncExternalStore(subscribeSidebar, isSidebarCollapsed, () => false);
  const label = collapsed ? "Expand sidebar" : "Collapse sidebar";
  return (
    <button
      type="button"
      onClick={() => setSidebarCollapsed(!collapsed)}
      aria-expanded={!collapsed}
      aria-label={label}
      title={label}
      className="absolute top-5 -right-3 hidden size-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-xs transition-colors hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none md:flex"
    >
      <Icon name="chevron_left" className="text-[16px] sidebar-collapsed:rotate-180" />
    </button>
  );
}

type NavLinkProps = { href: string; section: string; label: string; icon: string; onNavigate: () => void };

/** The URL of a page like /dashboard/[id] is not known at build time, so only the highlight waits for it. */
function NavLink(props: NavLinkProps) {
  return (
    <Suspense fallback={<NavLinkView {...props} active={false} />}>
      <ActiveNavLink {...props} />
    </Suspense>
  );
}

function ActiveNavLink(props: NavLinkProps) {
  return <NavLinkView {...props} active={usePathname().startsWith(props.section)} />;
}

function NavLinkView({ href, label, icon, active, onNavigate }: NavLinkProps & { active: boolean }) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      title={label}
      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs whitespace-nowrap transition-colors sidebar-collapsed:gap-0 sidebar-collapsed:px-[11px] ${
        active ? "bg-sky-50 font-semibold text-sky-700" : "font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
      }`}
    >
      <Icon name={icon} className="text-[18px]" />
      <span className="sidebar-collapsed:sr-only">{label}</span>
    </Link>
  );
}
