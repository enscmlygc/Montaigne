"use client";

import { TRY } from "@/lib/constants";
import { dueInfo } from "@/lib/dates";
import type { Issue } from "@/lib/types";
import { CircleDot, Coins, Loader2, TimerReset } from "lucide-react";

export function Stats({ issues }: { issues: Issue[] }) {
  const open = issues.filter((i) => i.status === "open").length;
  const inProgress = issues.filter((i) => i.status === "in_progress").length;

  const pendingAmount = issues
    .filter((i) => i.status !== "closed" && i.amount != null)
    .reduce((sum, i) => sum + (i.amount ?? 0), 0);

  const dueSoon = issues.filter((i) => {
    if (i.status === "closed") return false;
    const info = dueInfo(i.due_date);
    return info && (info.tone === "overdue" || info.tone === "today" || info.tone === "soon");
  }).length;

  const cards = [
    {
      label: "Açık işler",
      value: String(open),
      icon: CircleDot,
      tint: "from-rose-500 to-orange-400",
    },
    {
      label: "Devam eden",
      value: String(inProgress),
      icon: Loader2,
      tint: "from-blue-500 to-indigo-400",
    },
    {
      label: "Bekleyen ödeme",
      value: pendingAmount > 0 ? TRY.format(pendingAmount) : "—",
      icon: Coins,
      tint: "from-emerald-500 to-green-400",
    },
    {
      label: "Yaklaşan / geçen",
      value: String(dueSoon),
      icon: TimerReset,
      tint: "from-fuchsia-500 to-pink-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((c) => (
        <div
          key={c.label}
          className="relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white/70 p-4 shadow-card backdrop-blur-sm"
        >
          <div
            className={`absolute -right-4 -top-4 h-16 w-16 rounded-full bg-gradient-to-br ${c.tint} opacity-10`}
          />
          <div
            className={`mb-2 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${c.tint} text-white shadow-sm`}
          >
            <c.icon className="h-5 w-5" />
          </div>
          <div className="text-xl font-extrabold leading-none text-ink">
            {c.value}
          </div>
          <div className="mt-1 text-xs font-semibold text-ink-faint">
            {c.label}
          </div>
        </div>
      ))}
    </div>
  );
}
