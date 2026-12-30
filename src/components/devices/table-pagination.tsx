import { Icon } from "@/components/ui/icon";

export function TablePagination({ shown, total }: { shown: number; total: number }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-space-sm bg-surface-container-low/40 p-4 text-body-sm text-on-surface-variant">
      <div className="flex items-center gap-space-md">
        <span>
          Showing <strong className="text-on-surface">{shown ? `1 – ${shown}` : 0}</strong> of{" "}
          <strong className="text-on-surface">{total.toLocaleString("en-US")}</strong> configured nodes
        </span>
        <label className="flex items-center gap-1.5">
          <span className="text-outline">Per page:</span>
          <select className="rounded bg-surface-container-lowest px-2 py-0.5 font-metric-mono text-body-sm text-on-surface shadow-sm focus:ring-1 focus:ring-primary focus:outline-none">
            <option>25</option>
            <option>50</option>
            <option>100</option>
          </select>
        </label>
      </div>
      <div className="flex items-center gap-1">
        <button type="button" disabled className="cursor-not-allowed rounded p-1 text-outline/50" aria-label="First page">
          <Icon name="first_page" className="text-[18px]" />
        </button>
        <button type="button" disabled className="cursor-not-allowed rounded p-1 text-outline/50" aria-label="Previous page">
          <Icon name="chevron_left" className="text-[18px]" />
        </button>
        <div className="flex items-center gap-1 px-2">
          <span className="flex h-6 w-6 items-center justify-center rounded bg-primary font-metric-mono text-[12px] font-semibold text-on-primary">1</span>
          {[2, 3].map((p) => (
            <button key={p} type="button" className="flex h-6 w-6 items-center justify-center rounded font-metric-mono text-[12px] text-on-surface hover:bg-surface-container">
              {p}
            </button>
          ))}
          <span className="text-outline">…</span>
          <button type="button" className="flex h-6 w-6 items-center justify-center rounded font-metric-mono text-[12px] text-on-surface hover:bg-surface-container">
            57
          </button>
        </div>
        <button type="button" className="rounded p-1 text-on-surface hover:bg-surface-container" aria-label="Next page">
          <Icon name="chevron_right" className="text-[18px]" />
        </button>
        <button type="button" className="rounded p-1 text-on-surface hover:bg-surface-container" aria-label="Last page">
          <Icon name="last_page" className="text-[18px]" />
        </button>
      </div>
    </div>
  );
}
