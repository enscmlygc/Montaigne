"use client";

import { useState } from "react";
import {
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { tr } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CATEGORIES } from "@/lib/constants";
import type { Issue } from "@/lib/types";

type Mode = "month" | "week";
const WEEK_OPTS = { weekStartsOn: 1 as const, locale: tr };
const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

export function CalendarView({
  issues,
  onIssueClick,
}: {
  issues: Issue[];
  onIssueClick: (issue: Issue) => void;
}) {
  const [mode, setMode] = useState<Mode>("month");
  const [cursor, setCursor] = useState<Date>(() => new Date());

  const rangeStart =
    mode === "month"
      ? startOfWeek(startOfMonth(cursor), WEEK_OPTS)
      : startOfWeek(cursor, WEEK_OPTS);
  const rangeEnd =
    mode === "month"
      ? endOfWeek(endOfMonth(cursor), WEEK_OPTS)
      : endOfWeek(cursor, WEEK_OPTS);

  const days = eachDayOfInterval({ start: rangeStart, end: rangeEnd });

  const dated = issues.filter((i) => i.due_date);
  const undated = issues.filter((i) => !i.due_date);

  const forDay = (day: Date) =>
    dated.filter((i) => isSameDay(parseISO(i.due_date as string), day));

  const shift = (dir: number) =>
    setCursor((c) => (mode === "month" ? addMonths(c, dir) : addWeeks(c, dir)));

  const title =
    mode === "month"
      ? format(cursor, "MMMM yyyy", { locale: tr })
      : `${format(rangeStart, "d MMM", { locale: tr })} – ${format(
          rangeEnd,
          "d MMM yyyy",
          { locale: tr },
        )}`;

  return (
    <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-4 shadow-card backdrop-blur-sm">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => shift(-1)}
            className="rounded-lg p-2 text-ink-soft hover:bg-slate-100"
            aria-label="Önceki"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h2 className="min-w-[160px] text-center text-base font-extrabold capitalize text-ink">
            {title}
          </h2>
          <button
            type="button"
            onClick={() => shift(1)}
            className="rounded-lg p-2 text-ink-soft hover:bg-slate-100"
            aria-label="Sonraki"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setCursor(new Date())}
            className="ml-1 rounded-lg px-3 py-1.5 text-xs font-bold text-brand-600 hover:bg-brand-50"
          >
            Bugün
          </button>
        </div>

        <div className="flex rounded-xl bg-slate-100 p-1">
          {(["month", "week"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                mode === m
                  ? "bg-white text-ink shadow-sm"
                  : "text-ink-faint hover:text-ink-soft"
              }`}
            >
              {m === "month" ? "Ay" : "Hafta"}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-7 gap-1.5">
        {WEEKDAYS.map((d) => (
          <div
            key={d}
            className="pb-1 text-center text-[11px] font-bold uppercase tracking-wide text-ink-faint"
          >
            {d}
          </div>
        ))}

        {days.map((day) => {
          const dayIssues = forDay(day);
          const muted = mode === "month" && !isSameMonth(day, cursor);
          const today = isToday(day);
          return (
            <div
              key={day.toISOString()}
              className={`flex flex-col rounded-xl border p-1.5 ${
                mode === "month" ? "min-h-[92px]" : "min-h-[180px]"
              } ${
                today
                  ? "border-brand-300 bg-brand-50/40"
                  : "border-slate-100 bg-white/50"
              } ${muted ? "opacity-40" : ""}`}
            >
              <div className="mb-1 flex justify-end">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                    today ? "bg-brand-500 text-white" : "text-ink-soft"
                  }`}
                >
                  {format(day, "d")}
                </span>
              </div>
              <div className="flex flex-col gap-1 overflow-hidden">
                {dayIssues.slice(0, mode === "month" ? 3 : 8).map((issue) => {
                  const cat = CATEGORIES[issue.category];
                  return (
                    <button
                      key={issue.id}
                      type="button"
                      onClick={() => onIssueClick(issue)}
                      className={`truncate rounded-md px-1.5 py-1 text-left text-[11px] font-semibold ${cat.bg} ${cat.text} hover:brightness-95`}
                      title={issue.title}
                    >
                      <span className="mr-0.5">{cat.emoji}</span>
                      {issue.title}
                    </button>
                  );
                })}
                {dayIssues.length > (mode === "month" ? 3 : 8) && (
                  <span className="px-1 text-[10px] font-bold text-ink-faint">
                    +{dayIssues.length - (mode === "month" ? 3 : 8)} daha
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {undated.length > 0 && (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-3">
          <div className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-faint">
            Tarihsiz işler ({undated.length})
          </div>
          <div className="flex flex-wrap gap-1.5">
            {undated.map((issue) => {
              const cat = CATEGORIES[issue.category];
              return (
                <button
                  key={issue.id}
                  type="button"
                  onClick={() => onIssueClick(issue)}
                  className={`chip ${cat.bg} ${cat.text} ${cat.border} border hover:brightness-95`}
                >
                  <span>{cat.emoji}</span>
                  {issue.title}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
