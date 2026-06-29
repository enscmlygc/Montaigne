import { CATEGORIES, PRIORITIES, STATUSES } from "@/lib/constants";
import { dueInfo } from "@/lib/dates";
import type { CategoryId, PriorityId, StatusId } from "@/lib/types";
import { CalendarClock } from "lucide-react";

export function CategoryBadge({
  category,
  solid = false,
}: {
  category: CategoryId;
  solid?: boolean;
}) {
  const c = CATEGORIES[category];
  return (
    <span
      className={`chip ${
        solid ? c.solid : `${c.bg} ${c.text} ${c.border} border`
      }`}
    >
      <span>{c.emoji}</span>
      {c.label}
    </span>
  );
}

export function StatusBadge({ status }: { status: StatusId }) {
  const s = STATUSES[status];
  return (
    <span className={`chip border ${s.bg} ${s.text} ${s.border}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: PriorityId }) {
  const p = PRIORITIES[priority];
  return (
    <span className={`chip ${p.bg} ${p.text}`}>
      <span>{p.icon}</span>
      {p.label}
    </span>
  );
}

const DUE_TONE = {
  overdue: "bg-red-100 text-red-700",
  today: "bg-orange-100 text-orange-700",
  soon: "bg-amber-100 text-amber-700",
  future: "bg-slate-100 text-slate-600",
} as const;

export function DueBadge({ due }: { due: string | null }) {
  const info = dueInfo(due);
  if (!info) return null;
  return (
    <span className={`chip ${DUE_TONE[info.tone]}`}>
      <CalendarClock className="h-3 w-3" />
      {info.label}
    </span>
  );
}
