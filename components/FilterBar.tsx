"use client";

import { CATEGORY_LIST, PEOPLE } from "@/lib/constants";
import type { CategoryId, PersonId } from "@/lib/types";
import { Search, X } from "lucide-react";
import { Avatar } from "./Avatar";

export interface Filters {
  search: string;
  categories: CategoryId[];
  assignee: PersonId | "all";
}

export const EMPTY_FILTERS: Filters = {
  search: "",
  categories: [],
  assignee: "all",
};

export function FilterBar({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
}) {
  const toggleCategory = (id: CategoryId) => {
    const has = filters.categories.includes(id);
    onChange({
      ...filters,
      categories: has
        ? filters.categories.filter((c) => c !== id)
        : [...filters.categories, id],
    });
  };

  const active =
    filters.search ||
    filters.categories.length > 0 ||
    filters.assignee !== "all";

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/70 bg-white/70 p-3 shadow-card backdrop-blur-sm lg:flex-row lg:items-center">
      {/* Arama */}
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
        <input
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          placeholder="İş ara..."
          className="input pl-9"
        />
      </div>

      {/* Kategori filtreleri */}
      <div className="flex flex-wrap items-center gap-1.5">
        {CATEGORY_LIST.map((c) => {
          const on = filters.categories.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => toggleCategory(c.id)}
              className={`chip border transition ${
                on
                  ? `${c.solid} border-transparent`
                  : `bg-white ${c.text} ${c.border} hover:bg-slate-50`
              }`}
              title={c.label}
            >
              <span>{c.emoji}</span>
              <span className="hidden sm:inline">{c.label}</span>
            </button>
          );
        })}
      </div>

      {/* Kişi filtresi */}
      <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => onChange({ ...filters, assignee: "all" })}
          className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
            filters.assignee === "all"
              ? "bg-white text-ink shadow-sm"
              : "text-ink-faint"
          }`}
        >
          Herkes
        </button>
        {(["ECY", "YG"] as PersonId[]).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onChange({ ...filters, assignee: p })}
            className={`flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-bold transition ${
              filters.assignee === p
                ? "bg-white text-ink shadow-sm"
                : "text-ink-faint"
            }`}
            title={PEOPLE[p].name}
          >
            <Avatar person={p} size="sm" />
          </button>
        ))}
      </div>

      {active && (
        <button
          type="button"
          onClick={() => onChange(EMPTY_FILTERS)}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-ink-faint hover:bg-slate-100 hover:text-ink-soft"
        >
          <X className="h-3.5 w-3.5" /> Temizle
        </button>
      )}
    </div>
  );
}
