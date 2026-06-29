"use client";

import { CalendarDays, KanbanSquare, List } from "lucide-react";

export type ViewId = "kanban" | "list" | "calendar";

const TABS: { id: ViewId; label: string; icon: typeof List }[] = [
  { id: "kanban", label: "Kanban", icon: KanbanSquare },
  { id: "list", label: "Liste", icon: List },
  { id: "calendar", label: "Takvim", icon: CalendarDays },
];

export function ViewTabs({
  value,
  onChange,
}: {
  value: ViewId;
  onChange: (v: ViewId) => void;
}) {
  return (
    <div className="inline-flex rounded-2xl border border-slate-200/70 bg-white/70 p-1 shadow-card backdrop-blur-sm">
      {TABS.map((t) => {
        const active = value === t.id;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onChange(t.id)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
              active
                ? "bg-gradient-to-br from-brand-500 to-brand-400 text-white shadow-sm"
                : "text-ink-faint hover:text-ink-soft"
            }`}
          >
            <t.icon className="h-4 w-4" />
            <span>{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}
