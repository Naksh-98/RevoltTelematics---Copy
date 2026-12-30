"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { card, field, primaryButton } from "@/components/ui/form-styles";

export type Column<T> = {
  header: string;
  cell: (item: T) => ReactNode;
  align?: "right";
  /** Makes the column sortable; rows start sorted by it. */
  sortBy?: (item: T) => string;
};

type Props<T> = {
  items: T[];
  /** Singular and plural, e.g. ["workspace user", "workspace users"]. */
  noun: [string, string];
  columns: Column<T>[];
  /** Text the search box looks in. Leave out for no search box. */
  searchText?: (item: T) => string;
  filter?: { label: string; options: { value: string; label: string }[]; valueOf: (item: T) => string };
  createLabel: string;
  onCreate: () => void;
  /** Row buttons in the Options column. */
  options: (item: T) => ReactNode;
};

export function SettingsTable<T extends { id: string }>({ items, noun, columns, searchText, filter, createLabel, onCreate, options }: Props<T>) {
  const [query, setQuery] = useState("");
  const [filterValue, setFilterValue] = useState("");
  const [ascending, setAscending] = useState(true);

  const q = query.trim().toLowerCase();
  const rows = items.filter((item) => (!q || searchText?.(item).toLowerCase().includes(q)) && (!filterValue || filter?.valueOf(item) === filterValue));
  const sortBy = columns.find((c) => c.sortBy)?.sortBy;
  if (sortBy) rows.sort((a, b) => sortBy(a).localeCompare(sortBy(b)) * (ascending ? 1 : -1));

  return (
    <section className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-xs text-slate-500" aria-live="polite">
          Showing <span className="font-semibold text-slate-800">{rows.length}</span> {noun[rows.length === 1 ? 0 : 1]}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {searchText && (
            <div className="relative">
              <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[17px] text-slate-400" />
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label={`Search ${noun[1]}`} placeholder={`Search ${noun[1]}...`} className={`${field} pl-9 sm:w-64`} />
            </div>
          )}
          {filter && (
            <label className="flex items-center gap-2">
              <Icon name="filter_alt" filled className="text-[18px] text-slate-500" />
              <select aria-label={filter.label} value={filterValue} onChange={(e) => setFilterValue(e.target.value)} className={field}>
                <option value="">{filter.label}</option>
                {filter.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button type="button" onClick={onCreate} className={primaryButton}>
            <Icon name="add" className="text-[17px]" />
            {createLabel}
          </button>
        </div>
      </div>

      <div className={card}>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/90 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                {columns.map((c) => (
                  <th
                    key={c.header}
                    scope="col"
                    aria-sort={c.sortBy ? (ascending ? "ascending" : "descending") : undefined}
                    className={`px-5 py-3.5 whitespace-nowrap ${c.align === "right" ? "text-right" : ""}`}
                  >
                    {c.sortBy ? (
                      <button type="button" onClick={() => setAscending((v) => !v)} className="inline-flex items-center gap-1 tracking-wider uppercase hover:text-slate-900">
                        {c.header}
                        <Icon name="expand_less" className={`text-[16px] transition-transform ${ascending ? "" : "rotate-180"}`} />
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                ))}
                <th scope="col" className="px-5 py-3.5 text-right">
                  Options
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 && (
                <tr>
                  <td colSpan={columns.length + 1} className="px-5 py-10 text-center text-slate-500">
                    {items.length === 0 ? `No ${noun[1]} yet.` : `No ${noun[1]} match.`}
                  </td>
                </tr>
              )}
              {rows.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-slate-50/80">
                  {columns.map((c) => (
                    <td key={c.header} className={`px-5 py-3 text-slate-600 ${c.align === "right" ? "text-right" : ""}`}>
                      {c.cell(item)}
                    </td>
                  ))}
                  <td className="px-5 py-3 text-right whitespace-nowrap">{options(item)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export function RowButton({ icon, label, danger, onClick }: { icon: string; label: string; danger?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`rounded-lg p-1.5 text-slate-400 transition-colors ${danger ? "hover:bg-rose-50 hover:text-rose-600" : "hover:bg-sky-50 hover:text-sky-600"}`}
    >
      <Icon name={icon} className="block text-[17px]" />
    </button>
  );
}
