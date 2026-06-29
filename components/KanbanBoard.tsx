"use client";

import { useState } from "react";
import { STATUSES, STATUS_ORDER } from "@/lib/constants";
import type { Issue, StatusId } from "@/lib/types";
import { IssueCard } from "./IssueCard";

export function KanbanBoard({
  issues,
  commentCounts,
  onCardClick,
  onMove,
}: {
  issues: Issue[];
  commentCounts: Record<string, number>;
  onCardClick: (issue: Issue) => void;
  onMove: (issueId: string, status: StatusId) => void;
}) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overCol, setOverCol] = useState<StatusId | null>(null);

  const byStatus = (s: StatusId) =>
    issues
      .filter((i) => i.status === s)
      .sort((a, b) => a.position - b.position);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {STATUS_ORDER.map((statusId) => {
        const meta = STATUSES[statusId];
        const cards = byStatus(statusId);
        const isOver = overCol === statusId;
        return (
          <section
            key={statusId}
            onDragOver={(e) => {
              if (draggingId) {
                e.preventDefault();
                setOverCol(statusId);
              }
            }}
            onDragLeave={(e) => {
              // yalnızca sütundan gerçekten çıkınca temizle
              if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                setOverCol((c) => (c === statusId ? null : c));
              }
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (draggingId) onMove(draggingId, statusId);
              setDraggingId(null);
              setOverCol(null);
            }}
            className={`flex flex-col rounded-3xl border border-slate-200/70 bg-white/60 p-3 backdrop-blur-sm transition-colors ${
              isOver ? "drop-active" : ""
            }`}
          >
            <header className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full bg-gradient-to-r ${meta.columnAccent}`}
                />
                <h2 className="text-sm font-extrabold text-ink">{meta.label}</h2>
              </div>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-ink-soft">
                {cards.length}
              </span>
            </header>

            <div className="flex min-h-[120px] flex-1 flex-col gap-3">
              {cards.map((issue) => (
                <div key={issue.id} className={draggingId === issue.id ? "dragging" : ""}>
                  <IssueCard
                    issue={issue}
                    commentCount={commentCounts[issue.id] ?? 0}
                    onClick={() => onCardClick(issue)}
                    draggable
                    onDragStart={() => setDraggingId(issue.id)}
                    onDragEnd={() => {
                      setDraggingId(null);
                      setOverCol(null);
                    }}
                  />
                </div>
              ))}

              {cards.length === 0 && (
                <div className="flex flex-1 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 py-8 text-center text-xs font-medium text-ink-faint">
                  {isOver ? "Buraya bırak" : "Boş"}
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
