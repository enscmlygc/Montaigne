"use client";

import { CATEGORIES, TRY } from "@/lib/constants";
import { relativeTime } from "@/lib/dates";
import type { Issue } from "@/lib/types";
import { Avatar, UnassignedAvatar } from "./Avatar";
import { CategoryBadge, DueBadge, StatusBadge } from "./Badges";
import { MessageCircle } from "lucide-react";

export function ListView({
  issues,
  commentCounts,
  onRowClick,
}: {
  issues: Issue[];
  commentCounts: Record<string, number>;
  onRowClick: (issue: Issue) => void;
}) {
  const sorted = [...issues].sort(
    (a, b) =>
      new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
  );

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 shadow-card backdrop-blur-sm">
      {/* Masaüstü tablo */}
      <table className="hidden w-full md:table">
        <thead>
          <tr className="border-b border-slate-200 text-left text-xs font-bold uppercase tracking-wide text-ink-faint">
            <th className="px-5 py-3">İş</th>
            <th className="px-3 py-3">Kategori</th>
            <th className="px-3 py-3">Atanan</th>
            <th className="px-3 py-3">Durum</th>
            <th className="px-3 py-3">Son Tarih</th>
            <th className="px-3 py-3 text-right">Tutar</th>
            <th className="px-3 py-3">Güncellendi</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((issue) => {
            const cat = CATEGORIES[issue.category];
            return (
              <tr
                key={issue.id}
                onClick={() => onRowClick(issue)}
                className="group cursor-pointer border-b border-slate-100 transition-colors last:border-0 hover:bg-brand-50/40"
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className={`h-8 w-1 shrink-0 rounded-full bg-gradient-to-b ${cat.bar}`} />
                    <div className="min-w-0">
                      <div
                        className={`truncate text-sm font-bold text-ink ${
                          issue.status === "closed"
                            ? "line-through decoration-slate-300"
                            : ""
                        }`}
                      >
                        {issue.title}
                      </div>
                      {commentCounts[issue.id] > 0 && (
                        <span className="mt-0.5 inline-flex items-center gap-1 text-xs text-ink-faint">
                          <MessageCircle className="h-3 w-3" />
                          {commentCounts[issue.id]} yorum
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3.5">
                  <CategoryBadge category={issue.category} />
                </td>
                <td className="px-3 py-3.5">
                  {issue.assignee ? (
                    <Avatar person={issue.assignee} size="sm" />
                  ) : (
                    <UnassignedAvatar size="sm" />
                  )}
                </td>
                <td className="px-3 py-3.5">
                  <StatusBadge status={issue.status} />
                </td>
                <td className="px-3 py-3.5">
                  <DueBadge due={issue.due_date} />
                </td>
                <td className="px-3 py-3.5 text-right text-sm font-bold text-emerald-700">
                  {issue.amount != null ? TRY.format(issue.amount) : ""}
                </td>
                <td className="whitespace-nowrap px-3 py-3.5 text-xs text-ink-faint">
                  {relativeTime(issue.updated_at)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Mobil kart listesi */}
      <div className="divide-y divide-slate-100 md:hidden">
        {sorted.map((issue) => {
          const cat = CATEGORIES[issue.category];
          return (
            <button
              key={issue.id}
              type="button"
              onClick={() => onRowClick(issue)}
              className="flex w-full items-start gap-3 px-4 py-3.5 text-left active:bg-brand-50/50"
            >
              <span className={`mt-0.5 h-10 w-1 shrink-0 rounded-full bg-gradient-to-b ${cat.bar}`} />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-ink">{issue.title}</div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <StatusBadge status={issue.status} />
                  <DueBadge due={issue.due_date} />
                  {issue.amount != null && (
                    <span className="chip bg-emerald-50 text-emerald-700">
                      {TRY.format(issue.amount)}
                    </span>
                  )}
                </div>
              </div>
              {issue.assignee ? (
                <Avatar person={issue.assignee} size="sm" />
              ) : (
                <UnassignedAvatar size="sm" />
              )}
            </button>
          );
        })}
      </div>

      {sorted.length === 0 && (
        <div className="px-6 py-16 text-center text-sm font-medium text-ink-faint">
          Bu filtrelerle eşleşen iş yok.
        </div>
      )}
    </div>
  );
}
