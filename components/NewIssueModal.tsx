"use client";

import { useEffect, useState } from "react";
import {
  CATEGORY_LIST,
  PEOPLE,
  PRIORITY_LIST,
  STATUS_ORDER,
  STATUSES,
} from "@/lib/constants";
import type {
  CategoryId,
  Issue,
  NewIssueInput,
  PersonId,
  PriorityId,
  StatusId,
} from "@/lib/types";
import { Avatar, UnassignedAvatar } from "./Avatar";
import { X } from "lucide-react";

export function NewIssueModal({
  initial,
  currentUser,
  defaultStatus,
  onClose,
  onSubmit,
}: {
  initial: Issue | null;
  currentUser: PersonId;
  defaultStatus?: StatusId;
  onClose: () => void;
  onSubmit: (data: NewIssueInput) => void;
}) {
  const isEdit = Boolean(initial);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState<CategoryId>(
    initial?.category ?? "ortak_is",
  );
  const [status, setStatus] = useState<StatusId>(
    initial?.status ?? defaultStatus ?? "open",
  );
  const [assignee, setAssignee] = useState<PersonId | null>(
    initial?.assignee ?? null,
  );
  const [priority, setPriority] = useState<PriorityId>(
    initial?.priority ?? "medium",
  );
  const [dueDate, setDueDate] = useState<string>(initial?.due_date ?? "");
  const [amount, setAmount] = useState<string>(
    initial?.amount != null ? String(initial.amount) : "",
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = () => {
    if (!title.trim()) return;
    const parsedAmount = Number(amount);
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      category,
      status,
      assignee,
      priority,
      due_date: dueDate || null,
      amount:
        amount.trim() && !Number.isNaN(parsedAmount) ? parsedAmount : null,
      created_by: initial?.created_by ?? currentUser,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div
        className="absolute inset-0 bg-ink/40 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div className="relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-pop animate-pop-in sm:rounded-3xl">
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-extrabold text-ink">
            {isEdit ? "İşi düzenle" : "Yeni iş ekle"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-ink-faint hover:bg-slate-100"
            aria-label="Kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="space-y-4 overflow-y-auto p-5">
          {/* Başlık */}
          <div>
            <label className="label">Başlık</label>
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
              }}
              placeholder="Örn. ABC Ltd. ile iş görüşmesi"
              className="input"
            />
          </div>

          {/* Kategori */}
          <div>
            <label className="label">Kategori</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_LIST.map((c) => {
                const active = category === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={`chip border transition ${
                      active
                        ? `${c.solid} border-transparent scale-105`
                        : `${c.bg} ${c.text} ${c.border}`
                    }`}
                  >
                    <span>{c.emoji}</span>
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Açıklama */}
          <div>
            <label className="label">Açıklama</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Detaylar, notlar..."
              className="input resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Atanan */}
            <div>
              <label className="label">Atanan</label>
              <div className="flex items-center gap-2">
                {(["ECY", "YG"] as PersonId[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setAssignee(assignee === p ? null : p)}
                    className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition ${
                      assignee === p
                        ? "border-brand-300 bg-brand-50 text-ink"
                        : "border-slate-200 text-ink-faint hover:border-slate-300"
                    }`}
                  >
                    <Avatar person={p} size="sm" />
                    {p}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setAssignee(null)}
                  className={`rounded-xl border px-2.5 py-2 transition ${
                    assignee === null
                      ? "border-brand-300 bg-brand-50"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                  title="Atama yok"
                >
                  <UnassignedAvatar size="sm" />
                </button>
              </div>
            </div>

            {/* Öncelik */}
            <div>
              <label className="label">Öncelik</label>
              <div className="flex gap-1.5">
                {PRIORITY_LIST.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPriority(p.id)}
                    className={`chip flex-1 justify-center border ${
                      priority === p.id
                        ? `${p.bg} ${p.text} border-transparent`
                        : "bg-white text-ink-faint border-slate-200"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Son tarih */}
            <div>
              <label className="label">Son Tarih</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="input"
              />
            </div>

            {/* Tutar */}
            <div>
              <label className="label">Tutar (₺)</label>
              <input
                type="number"
                inputMode="numeric"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="örn. ödeme tutarı"
                className="input"
              />
            </div>
          </div>

          {/* Durum */}
          <div>
            <label className="label">Durum</label>
            <div className="flex gap-1.5 rounded-xl bg-slate-100 p-1">
              {STATUS_ORDER.map((s) => {
                const meta = STATUSES[s];
                const active = status === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatus(s)}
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
        </div>

        <footer className="flex items-center justify-end gap-2 border-t border-slate-100 px-5 py-4">
          <button type="button" onClick={onClose} className="btn-ghost">
            Vazgeç
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={!title.trim()}
            className="btn-primary"
          >
            {isEdit ? "Kaydet" : "Ekle"}
          </button>
        </footer>
      </div>
    </div>
  );
}
