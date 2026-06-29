"use client";

import { CATEGORIES, TRY } from "@/lib/constants";
import type { Issue } from "@/lib/types";
import { Avatar, UnassignedAvatar } from "./Avatar";
import { CategoryBadge, DueBadge, PriorityBadge } from "./Badges";
import { MessageCircle } from "lucide-react";

export function IssueCard({
  issue,
  commentCount,
  onClick,
  draggable = false,
  onDragStart,
  onDragEnd,
}: {
  issue: Issue;
  commentCount: number;
  onClick: () => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragEnd?: (e: React.DragEvent) => void;
}) {
  const cat = CATEGORIES[issue.category];
  return (
    <button
      type="button"
      onClick={onClick}
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={`card-hover group relative w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-left shadow-card ${
        draggable ? "cursor-grab active:cursor-grabbing" : ""
      } ${issue.status === "closed" ? "opacity-75" : ""}`}
    >
      {/* Kategori şeridi */}
      <span
        className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${cat.bar}`}
      />
      <div className="p-3.5 pt-4">
        <div className="mb-2 flex items-start justify-between gap-2">
          <CategoryBadge category={issue.category} />
          {issue.priority === "high" && <PriorityBadge priority="high" />}
        </div>

        <h3
          className={`text-sm font-bold leading-snug text-ink ${
            issue.status === "closed" ? "line-through decoration-slate-300" : ""
          }`}
        >
          {issue.title}
        </h3>

        {issue.description && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-faint">
            {issue.description}
          </p>
        )}

        {issue.amount != null && (
          <div className="mt-2.5 inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700">
            {TRY.format(issue.amount)}
          </div>
        )}

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {issue.assignee ? (
              <Avatar person={issue.assignee} size="sm" />
            ) : (
              <UnassignedAvatar size="sm" />
            )}
            <DueBadge due={issue.due_date} />
          </div>
          {commentCount > 0 && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-faint">
              <MessageCircle className="h-3.5 w-3.5" />
              {commentCount}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
