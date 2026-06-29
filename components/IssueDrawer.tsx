"use client";

import { useEffect, useRef, useState } from "react";
import {
  CATEGORIES,
  PEOPLE,
  PRIORITIES,
  STATUSES,
  STATUS_ORDER,
  TRY,
} from "@/lib/constants";
import { formatDateLong, formatTime, relativeTime } from "@/lib/dates";
import type {
  Comment,
  Issue,
  IssuePatch,
  PersonId,
  StatusId,
} from "@/lib/types";
import { Avatar, UnassignedAvatar } from "./Avatar";
import { CategoryBadge, DueBadge } from "./Badges";
import {
  CalendarClock,
  Check,
  CheckCircle2,
  Flag,
  Pencil,
  Send,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";

export function IssueDrawer({
  issue,
  comments,
  currentUser,
  onClose,
  onUpdate,
  onDelete,
  onAddComment,
  onEdit,
}: {
  issue: Issue;
  comments: Comment[];
  currentUser: PersonId;
  onClose: () => void;
  onUpdate: (patch: IssuePatch) => void;
  onDelete: () => void;
  onAddComment: (body: string) => void;
  onEdit: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const threadRef = useRef<HTMLDivElement>(null);
  const cat = CATEGORIES[issue.category];

  const thread = comments
    .filter((c) => c.issue_id === issue.id)
    .sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    );

  // Yeni yorum gelince en alta kaydır
  useEffect(() => {
    threadRef.current?.scrollTo({
      top: threadRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [thread.length]);

  // Esc ile kapat
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const send = () => {
    const body = draft.trim();
    if (!body) return;
    onAddComment(body);
    setDraft("");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Karartma */}
      <div
        className="absolute inset-0 bg-ink/40 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      <aside className="relative flex h-full w-full max-w-lg flex-col bg-white shadow-pop animate-slide-in">
        {/* Üst şerit */}
        <div className={`h-1.5 bg-gradient-to-r ${cat.bar}`} />

        {/* Başlık */}
        <header className="flex items-start gap-3 border-b border-slate-100 p-5">
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <CategoryBadge category={issue.category} />
              <span className="text-xs text-ink-faint">
                {relativeTime(issue.created_at)} ·{" "}
                {PEOPLE[issue.created_by].short} açtı
              </span>
            </div>
            <h2 className="text-lg font-extrabold leading-tight text-ink">
              {issue.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-ink-faint hover:bg-slate-100"
            aria-label="Kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* İçerik (kaydırılır) */}
        <div ref={threadRef} className="flex-1 overflow-y-auto">
          <div className="space-y-5 p-5">
            {/* Durum seçici */}
            <div>
              <span className="label">Durum</span>
              <div className="flex gap-1.5 rounded-xl bg-slate-100 p-1">
                {STATUS_ORDER.map((s) => {
                  const meta = STATUSES[s];
                  const active = issue.status === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => onUpdate({ status: s })}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-bold transition ${
                        active
                          ? "bg-white text-ink shadow-sm"
                          : "text-ink-faint hover:text-ink-soft"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                      {meta.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Meta bilgiler */}
            <div className="grid grid-cols-2 gap-3">
              {/* Atanan */}
              <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-3">
                <span className="label flex items-center gap-1">
                  <UserPlus className="h-3 w-3" /> Atanan
                </span>
                <div className="flex items-center gap-1.5">
                  {(["ECY", "YG"] as PersonId[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() =>
                        onUpdate({ assignee: issue.assignee === p ? null : p })
                      }
                      className={`rounded-full transition ${
                        issue.assignee === p
                          ? "scale-105"
                          : "opacity-40 hover:opacity-80"
                      }`}
                    >
                      <Avatar person={p} size="md" ring={issue.assignee === p} />
                    </button>
                  ))}
                  {!issue.assignee && <UnassignedAvatar size="md" />}
                </div>
              </div>

              {/* Öncelik */}
              <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-3">
                <span className="label flex items-center gap-1">
                  <Flag className="h-3 w-3" /> Öncelik
                </span>
                <div className="flex gap-1">
                  {(["low", "medium", "high"] as const).map((p) => {
                    const meta = PRIORITIES[p];
                    const active = issue.priority === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => onUpdate({ priority: p })}
                        className={`chip ${
                          active
                            ? meta.bg + " " + meta.text
                            : "bg-white text-ink-faint border border-slate-200"
                        }`}
                      >
                        {meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Son tarih */}
              <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-3">
                <span className="label flex items-center gap-1">
                  <CalendarClock className="h-3 w-3" /> Son Tarih
                </span>
                {issue.due_date ? (
                  <div className="text-sm font-bold text-ink">
                    {formatDateLong(issue.due_date)}
                    <div className="mt-1">
                      <DueBadge due={issue.due_date} />
                    </div>
                  </div>
                ) : (
                  <span className="text-sm text-ink-faint">—</span>
                )}
              </div>

              {/* Tutar */}
              <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-3">
                <span className="label">Tutar</span>
                {issue.amount != null ? (
                  <div className="text-base font-extrabold text-emerald-700">
                    {TRY.format(issue.amount)}
                  </div>
                ) : (
                  <span className="text-sm text-ink-faint">—</span>
                )}
              </div>
            </div>

            {/* Açıklama */}
            {issue.description && (
              <div>
                <span className="label">Açıklama</span>
                <p className="whitespace-pre-wrap rounded-2xl bg-slate-50/60 p-3.5 text-sm leading-relaxed text-ink-soft">
                  {issue.description}
                </p>
              </div>
            )}

            {/* Yorumlar */}
            <div>
              <span className="label">Sohbet · {thread.length} yorum</span>
              <div className="space-y-3">
                {thread.length === 0 && (
                  <p className="rounded-2xl border border-dashed border-slate-200 p-4 text-center text-sm text-ink-faint">
                    Henüz yorum yok. İlk mesajı sen yaz 👇
                  </p>
                )}
                {thread.map((c) => {
                  const mine = c.author === currentUser;
                  const author = PEOPLE[c.author];
                  return (
                    <div
                      key={c.id}
                      className={`flex items-end gap-2 ${
                        mine ? "flex-row-reverse" : ""
                      }`}
                    >
                      <Avatar person={c.author} size="sm" />
                      <div
                        className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm shadow-sm ${
                          mine
                            ? "rounded-br-md bg-gradient-to-br from-brand-500 to-brand-400 text-white"
                            : "rounded-bl-md bg-slate-100 text-ink"
                        }`}
                      >
                        <div
                          className={`mb-0.5 text-[11px] font-bold ${
                            mine ? "text-white/80" : "text-ink-faint"
                          }`}
                        >
                          {author.short} · {formatTime(c.created_at)}
                        </div>
                        <div className="whitespace-pre-wrap leading-relaxed">
                          {c.body}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Yorum kutusu */}
        <div className="border-t border-slate-100 p-3">
          <div className="flex items-end gap-2">
            <Avatar person={currentUser} size="sm" />
            <div className="flex flex-1 items-end gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-100">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    send();
                  }
                }}
                rows={1}
                placeholder={`${PEOPLE[currentUser].short} olarak yaz... (⌘/Ctrl+Enter)`}
                className="max-h-28 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-ink-faint"
              />
              <button
                type="button"
                onClick={send}
                disabled={!draft.trim()}
                className="btn-primary !p-2.5"
                aria-label="Gönder"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Alt aksiyonlar */}
          <div className="mt-2 flex items-center justify-between px-1">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-ink-soft hover:bg-slate-100"
              >
                <Pencil className="h-3.5 w-3.5" /> Düzenle
              </button>
              {confirmDelete ? (
                <button
                  type="button"
                  onClick={onDelete}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Emin misin?
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-ink-faint hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Sil
                </button>
              )}
            </div>

            {issue.status !== "closed" ? (
              <button
                type="button"
                onClick={() => onUpdate({ status: "closed" })}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
              >
                <CheckCircle2 className="h-4 w-4" /> Kapat
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onUpdate({ status: "open" })}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
              >
                <Check className="h-4 w-4" /> Yeniden Aç
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
