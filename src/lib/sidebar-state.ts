/** Whether the sidebar is collapsed is an attribute on <html>, so CSS can use it before React starts. */
const KEY = "sidebar-collapsed";

/** Runs in <head>, before the first paint, so a collapsed sidebar does not flash open. */
export const sidebarScript = `try{if(localStorage.getItem("${KEY}")==="1")document.documentElement.dataset.sidebar="collapsed"}catch{}`;

const listeners = new Set<() => void>();

export function subscribeSidebar(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const isSidebarCollapsed = () => document.documentElement.dataset.sidebar === "collapsed";

export function setSidebarCollapsed(collapsed: boolean) {
  if (collapsed) document.documentElement.dataset.sidebar = "collapsed";
  else delete document.documentElement.dataset.sidebar;
  try {
    localStorage.setItem(KEY, collapsed ? "1" : "0");
  } catch {
    // Storage can be blocked; the choice then lasts until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
}
